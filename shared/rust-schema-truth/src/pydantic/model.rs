//! Objects: a `BaseModel` when the schema names properties, and a `dict` when it does not.

use std::rc::Rc;

use rustc_hash::FxHashSet;

use super::check::{Applicators, accepts, guarded, only};
use super::node::{Attributes, Fields, Node};
use super::{Generator, Place, annotated, examples, extra_notes};
use crate::document::alias_of;
use crate::json::{Object, Value};
use crate::merge::declared;
use crate::name::{pascal_case, snake_case};
use crate::pattern;
use crate::python::{Expr, Statement};
use crate::schema::{Types, accepts_everything, count, object, text};
use crate::value::{as_float, conform};

/// What a model does with a key it does not declare.
#[derive(Debug, PartialEq, Eq)]
enum Extra {
    /// Drops it, as Pydantic does unless told otherwise.
    Ignore,
    Allow,
    Forbid,
    /// Keeps it when its value is of a type.
    Typed(Expr),
}

impl Generator {
    pub(super) fn object(
        &mut self,
        node: Node,
        applicators: &Applicators,
        schema: &Object,
        place: &Place,
    ) -> Expr {
        if declared(&node.own).next().is_some() || !node.bases.is_empty() {
            self.model(&node, applicators, schema, place)
        } else {
            self.map(node, applicators, place)
        }
    }

    /// An object whose keys the schema does not name.
    fn map(&mut self, mut node: Node, applicators: &Applicators, place: &Place) -> Expr {
        let patterns = object(&node.own, "patternProperties");
        let is_closed = ["additionalProperties", "unevaluatedProperties"]
            .iter()
            .any(|keyword| node.own.get(*keyword) == Some(&Value::Bool(false)));
        // A map whose keys all have one shape: the shape is the type of the key.
        let shape = patterns
            .filter(|patterns| is_closed && patterns.len() == 1)
            .and_then(|patterns| patterns.iter().next())
            .map(|(pattern, value)| {
                let pattern = Value::String(Rc::clone(pattern));
                let key = [("type", Value::from("string")), ("pattern", pattern)];
                (Value::object(key), value.clone())
            });
        if let Some((key, value)) = shape {
            node.own.shift_remove("patternProperties");
            node.own.insert(Rc::from("additionalProperties"), value);
            node.own.entry(Rc::from("propertyNames")).or_insert(key);
        }
        let key = node.own.shift_remove("propertyNames").map_or_else(
            || Expr::name("str"),
            |names| self.schema(&names, &place.nested(&names, "Key"), Types::STRING),
        );
        let mut rules = Vec::new();
        let mut sizes = size_limits(&node.own);
        let value = match self.extra(&node, applicators, &Fields::default(), place, &mut rules) {
            Extra::Typed(value) => value,
            Extra::Forbid => {
                sizes = vec![Expr::keyword("max_length", Expr::text("0"))];
                Expr::name("Any")
            }
            Extra::Ignore | Extra::Allow => Expr::name("Any"),
        };
        self.key_rules(&node.own, &Fields::default(), place, &mut rules);
        rules.extend(self.rules(applicators, place, Types::OBJECT));
        let mut metadata = Vec::new();
        if !sizes.is_empty() {
            metadata.push(Expr::call("Field", sizes));
        }
        metadata.extend(self.validators(rules, place, Types::OBJECT));
        annotated(Expr::subscript("dict", vec![key, value]), metadata)
    }

    fn model(
        &mut self,
        node: &Node,
        applicators: &Applicators,
        schema: &Object,
        place: &Place,
    ) -> Expr {
        // A model that narrows what is inside of it can come to hold itself.
        let same = self.open.iter().find(|(open, held, _)| open == node && held == applicators);
        if let Some((.., name)) = same {
            return Expr::name(name.clone());
        }
        let name = match &place.definition {
            Some(_) => place.name.clone(),
            None => self.module.declare_nested(&place.name),
        };
        self.open.push((node.clone(), applicators.clone(), name.clone()));
        self.classes.insert(name.clone());
        if let Some(circle) = self.circle_at(place) {
            self.circles.insert(name.clone(), circle);
        }
        let place = Place { name: name.clone(), ..place.clone() };
        let own = &node.own;
        let bases = self.parents(&node.bases);
        let inherited = self.fields_of(&Node { bases: node.bases.clone(), ..Node::default() });
        let fields = self.fields_of(node);
        let attributes = self.attributes_of(node, &fields);
        let redeclared = self.redeclared(node, &bases, &inherited, &fields, &attributes);

        let mut body = Vec::new();
        let mut has_alias = false;
        for (property, (schema, is_required)) in &redeclared {
            let attribute = attributes.get(property).cloned().unwrap_or_default();
            has_alias |= attribute != **property;
            body.push(self.field(property, attribute, schema, *is_required, &place));
        }

        let mut rules = Vec::new();
        let extra = self.extra(node, applicators, &fields, &place, &mut rules);
        if let Extra::Typed(value) = &extra {
            let extras = Expr::subscript("dict", vec![Expr::name("str"), value.clone()]);
            let no_argument = Expr::keyword("init", Expr::text("False"));
            body.push(Statement::Assign {
                target: "__pydantic_extra__".to_owned(),
                annotation: Some(extras),
                value: Some(Expr::call("Field", vec![no_argument])),
            });
        }
        let sizes = only(own, &["maxProperties", "minProperties", "propertyNames"]);
        if !sizes.is_empty() {
            let place = place.private("Size");
            let sizes = Node { own: sizes, ..Node::default() };
            let sizes = self.map(sizes, &Applicators::default(), &place);
            rules.push(self.hold(sizes, &place, Expr::text("data")));
        }
        self.key_rules(own, &fields, &place, &mut rules);
        for base in &bases {
            // A base that is closed, or that holds its other keys to a type, says so of the
            // fields added here as well.
            if self.is_closed_to(base, &fields) {
                let base = self.reference(base);
                rules.push(self.hold(base, &place, Expr::text("data")));
            }
        }
        let applicators = applicators.map(|schema| self.in_types(schema, &fields));
        rules.extend(self.rules(&applicators, &place, Types::OBJECT));
        if !rules.is_empty() {
            let name = format!("_check_{}", snake_case(&name));
            body.push(Statement::Validator { name, body: guarded(rules) });
        }
        let config = config(&extra, has_alias, schema);
        if !config.is_empty() {
            let value = Expr::call("ConfigDict", config);
            body.insert(
                0,
                Statement::Assign {
                    target: "model_config".to_owned(),
                    annotation: None,
                    value: Some(value),
                },
            );
        }
        let bases = if bases.is_empty() {
            vec![Expr::name("BaseModel")]
        } else {
            bases.iter().map(|base| self.reference(base)).collect()
        };
        let doc =
            text(schema, "description").filter(|doc| !doc.trim().is_empty()).map(str::to_owned);
        self.module.push(name.clone(), Statement::Class { name: name.clone(), bases, doc, body });
        self.open.pop();
        Expr::name(name)
    }

    /// The bases a class names: without those another of them already inherits from.
    fn parents(&mut self, bases: &[Rc<str>]) -> Vec<Rc<str>> {
        let mut ancestors: FxHashSet<Rc<str>> = FxHashSet::default();
        let mut next = bases.to_vec();
        while let Some(pointer) = next.pop() {
            for base in &self.node_at(&pointer).bases {
                if ancestors.insert(Rc::clone(base)) {
                    next.push(Rc::clone(base));
                }
            }
        }
        bases.iter().filter(|base| !ancestors.contains(*base)).cloned().collect()
    }

    /// The fields a class writes: its own, and those of a base that it narrows, or that two bases
    /// have with different schemas or for the same attribute.
    fn redeclared(
        &mut self,
        node: &Node,
        bases: &[Rc<str>],
        inherited: &Fields,
        fields: &Fields,
        attributes: &Attributes,
    ) -> Fields {
        if node.bases.is_empty() {
            return fields.clone();
        }
        let of_bases: Vec<(Rc<Fields>, Rc<Attributes>)> =
            bases.iter().map(|base| (self.fields_at(base), self.attributes_at(base))).collect();
        let is_inherited = |(name, field): &(&Rc<str>, &(Value, bool))| {
            // The first base that has the field is the one the class takes it from.
            let version = of_bases
                .iter()
                .find_map(|(fields, attributes)| Some((fields.get(*name)?, attributes.get(*name))));
            inherited.get(*name) == Some(field) && version == Some((field, attributes.get(*name)))
        };
        let own = fields.iter().filter(|field| !is_inherited(field));
        own.map(|(name, field)| (Rc::clone(name), field.clone())).collect()
    }

    /// The attribute each field of a model is read by. One that a base has is called what it is
    /// there, and a property that Python can spell comes before one it cannot.
    pub(super) fn attributes_of(&mut self, node: &Node, fields: &Fields) -> Attributes {
        let mut attributes = Attributes::default();
        let mut taken: FxHashSet<String> = FxHashSet::default();
        for base in &node.bases {
            for (property, attribute) in self.attributes_at(base).iter() {
                if !attributes.contains_key(property) && taken.insert(attribute.clone()) {
                    attributes.insert(Rc::clone(property), attribute.clone());
                }
            }
        }
        let own = fields.keys().filter(|property| !attributes.contains_key(*property));
        let (spelled, others): (Vec<_>, Vec<_>) = own
            .map(|property| (Rc::clone(property), self.field_name(property)))
            .partition(|(property, attribute)| **property == **attribute);
        for (property, mut attribute) in spelled.into_iter().chain(others) {
            while !taken.insert(attribute.clone()) {
                attribute.push('_');
            }
            attributes.insert(property, attribute);
        }
        attributes
    }

    /// The attributes of a definition that is a model.
    fn attributes_at(&mut self, pointer: &Rc<str>) -> Rc<Attributes> {
        if let Some(attributes) = self.attributes.get(pointer) {
            return Rc::clone(attributes);
        }
        let node = self.node_at(pointer);
        let fields = self.fields_at(pointer);
        let attributes = Rc::new(self.attributes_of(&node, &fields));
        self.attributes.insert(Rc::clone(pointer), Rc::clone(&attributes));
        attributes
    }

    /// Whether what a base says of the keys it does not declare is about a field added to it.
    fn is_closed_to(&mut self, base: &Rc<str>, fields: &Fields) -> bool {
        let mut seen: FxHashSet<Rc<str>> = FxHashSet::default();
        let mut next = vec![Rc::clone(base)];
        while let Some(base) = next.pop() {
            let node = self.node_at(&base);
            let is_limited =
                ["additionalProperties", "unevaluatedProperties"].iter().any(|keyword| {
                    node.own.get(*keyword).is_some_and(|value| !accepts_everything(value))
                });
            if !is_limited {
                next.extend(node.bases.iter().filter(|base| seen.insert(Rc::clone(base))).cloned());
                continue;
            }
            let known = self.fields_at(&base);
            if fields.keys().any(|name| !known.contains_key(name)) {
                return true;
            }
        }
        false
    }

    fn field(
        &mut self,
        property: &str,
        attribute: String,
        schema: &Value,
        is_required: bool,
        place: &Place,
    ) -> Statement {
        let missing = Expr::name("MISSING");
        let alias = (attribute != property).then(|| Expr::keyword("alias", Expr::string(property)));
        let (annotation, default, mut arguments) = if *schema == Value::Bool(false) && !is_required
        {
            // No value is allowed, so the key has to be missing.
            (missing.clone(), Some(missing), Vec::new())
        } else {
            let inner = place.nested(schema, &pascal_case(property));
            let value = self.schema(schema, &inner, Types::ALL);
            let notes = self.notes(schema, &value, true);
            match self.default(schema, &value) {
                Some((default, true)) => {
                    let is_read = Expr::keyword("validate_default", Expr::text("True"));
                    (value, Some(default), [vec![is_read], notes].concat())
                }
                Some((default, false)) => (value, Some(default), notes),
                None if is_required => (value, None, notes),
                None => {
                    let mut members =
                        if let Expr::Union(members) = value { members } else { vec![value] };
                    members.push(missing.clone());
                    (Expr::Union(members), Some(missing), notes)
                }
            }
        };
        arguments.splice(0..0, alias);
        if arguments.is_empty() {
            return Statement::Assign {
                target: attribute,
                annotation: Some(annotation),
                value: default,
            };
        }
        // The limits of the type go into the one `Field` there is.
        let (annotation, limits) = match annotation {
            Expr::Subscript(name, mut items) if *name == Expr::name("Annotated") => {
                match items.as_mut_slice() {
                    [value, Expr::Call(function, limits)] if **function == Expr::name("Field") => {
                        (value.clone(), std::mem::take(limits))
                    }
                    _ => (Expr::Subscript(name, items), Vec::new()),
                }
            }
            annotation => (annotation, Vec::new()),
        };
        let default = default.map(|default| Expr::keyword("default", default));
        let arguments = default.into_iter().chain(limits).chain(arguments).collect();
        Statement::Assign {
            target: attribute,
            annotation: Some(annotation),
            value: Some(Expr::call("Field", arguments)),
        }
    }

    /// The `default` of a schema, when it is a value of the schema, and whether Pydantic has to
    /// read it: a date is written as text.
    fn default(&self, schema: &Value, value: &Expr) -> Option<(Expr, bool)> {
        let default = conform(&self.definitions, schema, &self.default_of(schema)?)?;
        let literal = as_float(&default)
            .filter(|_| is_float(value))
            .map_or_else(|| Expr::literal(&default), Expr::text);
        Some((literal, !self.is_plain(value)))
    }

    /// The `default` written beside a `$ref`, or on what it refers to.
    fn default_of(&self, schema: &Value) -> Option<Value> {
        let schema = schema.as_object()?;
        if let Some(default) = schema.get("default") {
            return Some(default.clone());
        }
        let target = alias_of(schema).and_then(|pointer| self.target(pointer))?;
        self.definitions.get(&target)?.as_object()?.get("default").cloned()
    }

    /// What the model does with other keys. What its configuration cannot say becomes a rule.
    fn extra(
        &mut self,
        node: &Node,
        applicators: &Applicators,
        fields: &Fields,
        place: &Place,
        rules: &mut Vec<Statement>,
    ) -> Extra {
        let own = &node.own;
        let patterns = object(own, "patternProperties");
        let mut matching = Vec::new();
        for (number, (pattern, schema)) in (1_usize..).zip(patterns.into_iter().flatten()) {
            let suffix =
                if number == 1 { "Pattern".to_owned() } else { format!("Pattern{number}") };
            let place = place.private(&suffix);
            let test = self.matches(pattern, &place);
            if !accepts_everything(schema) {
                rules.push(self.hold_items(schema, &place, vec![Expr::text("if "), test.clone()]));
            }
            matching.push(test);
        }
        // The properties that only a check knows of are kept, for what reads the model to see.
        let dependent = ["dependentSchemas", "dependencies"]
            .into_iter()
            .flat_map(|keyword| object(own, keyword).into_iter().flat_map(Object::values));
        let mut mentioned = FxHashSet::default();
        let mut looks_at_any = false;
        for schema in applicators.schemas().into_iter().chain(dependent) {
            self.in_place(schema, &mut FxHashSet::default(), &mut |schema| {
                let properties = object(schema, "properties").into_iter().flat_map(Object::keys);
                mentioned.extend(properties.cloned());
                looks_at_any |=
                    ["additionalProperties", "patternProperties", "unevaluatedProperties"]
                        .iter()
                        .any(|keyword| schema.contains_key(*keyword));
            });
        }
        mentioned.retain(|name| !fields.contains_key(name));
        let (additional, is_whole) =
            match (own.get("additionalProperties"), own.get("unevaluatedProperties")) {
                (Some(additional), _) => (Some(additional.clone()), false),
                (None, additional) => (additional.cloned(), true),
            };
        let keeps = !matching.is_empty() || !mentioned.is_empty();
        // Which keys a check has looked at by a pattern is only known with the value, so what is
        // left of them is not checked.
        let Some(additional) = additional
            .filter(|additional| !(accepts_everything(additional) || is_whole && looks_at_any))
        else {
            let is_open = own.contains_key("additionalProperties")
                || own.contains_key("unevaluatedProperties");
            return if keeps || is_open { Extra::Allow } else { Extra::Ignore };
        };
        // `additionalProperties` is about every key its own schema does not declare, and
        // `unevaluatedProperties` about those nothing in its place does. A field that is only
        // required has their type already.
        let properties = object(own, "properties").into_iter().flat_map(Object::keys);
        let mut looked_at: FxHashSet<Rc<str>> = properties.cloned().collect();
        if is_whole {
            for base in &node.bases {
                self.names_in_place(&Value::reference(base), &mut looked_at);
            }
        }
        let mut known: Vec<Rc<str>> = fields
            .iter()
            .filter(|(name, (schema, _))| looked_at.contains(*name) || *schema == additional)
            .map(|(name, _)| Rc::clone(name))
            .collect();
        if is_whole {
            let mut mentioned: Vec<Rc<str>> = mentioned.into_iter().collect();
            mentioned.sort_unstable();
            known.extend(mentioned);
        }
        let is_exact = matching.is_empty() && known.len() == fields.len();
        if is_exact && additional == Value::Bool(false) {
            return Extra::Forbid;
        }
        if is_exact {
            return Extra::Typed(self.described(
                &additional,
                &place.nested(&additional, "Extra"),
                Types::ALL,
            ));
        }
        let mut others = vec![Expr::text("if ")];
        if !known.is_empty() {
            let known = Expr::Set(known.iter().map(|name| Expr::string(name)).collect());
            let known = self.module.constant("", &format!("{}Known", place.name), known);
            others.push(Expr::Join(vec![Expr::text("k"), Expr::Operator("not in"), known]));
        }
        for test in matching {
            if others.len() > 1 {
                others.push(Expr::Operator("and"));
            }
            others.extend([Expr::text("not "), test]);
        }
        let others = if others.len() > 1 { others } else { Vec::new() };
        rules.push(self.hold_items(&additional, &place.private("Others"), others));
        Extra::Allow
    }

    /// The test that the key `k` matches a pattern.
    fn matches(&mut self, pattern: &str, place: &Place) -> Expr {
        pattern::search(pattern).unwrap_or_else(|| {
            let pattern = Expr::keyword("pattern", pattern::constraint(pattern));
            let key = annotated(Expr::name("str"), vec![Expr::call("Field", vec![pattern])]);
            let test = self.module.constant("is_", &format!("{}Key", place.name), accepts(key));
            Expr::Call(Box::new(test), vec![Expr::text("k")])
        })
    }

    /// A schema a model is checked against, with the types the model gives its properties: the
    /// `minLength` of a property that is a string says nothing of a number.
    fn in_types(&mut self, schema: &Value, fields: &Fields) -> Value {
        let Value::Object(schema) = schema else { return schema.clone() };
        let mut schema = Object::clone(schema);
        if let Some(Value::Object(properties)) = schema.get_mut("properties") {
            for (name, property) in Rc::make_mut(properties) {
                let (Some((field, _)), Value::Object(property)) = (fields.get(name), property)
                else {
                    continue;
                };
                let says_its_type = ["$ref", "allOf", "const", "enum", "properties", "type"]
                    .iter()
                    .any(|keyword| property.contains_key(*keyword));
                let types =
                    field.as_object().map_or(Types::ALL, |field| self.node(field, &[]).allowed());
                if !says_its_type && types != Types::ALL && !types.is_empty() {
                    Rc::make_mut(property).insert(Rc::from("type"), types.to_value());
                }
            }
        }
        for keyword in ["allOf", "anyOf", "oneOf"] {
            if let Some(Value::Array(members)) = schema.get_mut(keyword) {
                for member in Rc::make_mut(members) {
                    *member = self.in_types(member, fields);
                }
            }
        }
        Value::from(schema)
    }

    /// The rule that the values of some keys satisfy a schema. A `false` one is satisfied by none,
    /// which is a model that has no field and forbids the rest.
    fn hold_items(&mut self, schema: &Value, place: &Place, condition: Vec<Expr>) -> Statement {
        let value = if *schema == Value::Bool(false) {
            let closed = [(Rc::from("additionalProperties"), Value::Bool(false))];
            let node = Node { own: Object::from_iter(closed), ..Node::default() };
            self.model(&node, &Applicators::default(), &Object::default(), place)
        } else {
            let value = self.schema(schema, &place.private("Value"), Types::ALL);
            Expr::subscript("dict", vec![Expr::name("str"), value])
        };
        let mut clauses = vec![Expr::text("k: v"), Expr::text("for k, v in data.items()")];
        if !condition.is_empty() {
            clauses.push(Expr::Join(condition));
        }
        self.hold(value, place, Expr::Set(vec![Expr::Comprehension(clauses)]))
    }

    /// The rules about the keys that need others beside them.
    fn key_rules(
        &mut self,
        own: &Object,
        fields: &Fields,
        place: &Place,
        rules: &mut Vec<Statement>,
    ) {
        for keyword in ["dependentRequired", "dependentSchemas", "dependencies"] {
            for (key, needed) in object(own, keyword).into_iter().flatten() {
                // Draft 7 writes both kinds under one keyword.
                let schema = match needed {
                    Value::Array(names) if names.is_empty() => continue,
                    names @ Value::Array(_) => Value::object([
                        ("type", Value::from("object")),
                        ("required", names.clone()),
                    ]),
                    schema if accepts_everything(schema) => continue,
                    schema => self.in_types(schema, fields),
                };
                let place = place.private(&format!("With{}", pascal_case(key)));
                let value = self.schema(&schema, &place, Types::OBJECT);
                let then = vec![self.hold(value, &place, Expr::text("data"))];
                let test = vec![Expr::string(key), Expr::Operator("in"), Expr::text("data")];
                let test = Expr::Join(test);
                rules.push(Statement::If { test, then, otherwise: Vec::new() });
            }
        }
    }
}

/// Whether the numbers of a type are floats.
fn is_float(value: &Expr) -> bool {
    match value {
        Expr::Name(name) => name == "StrictFloat",
        Expr::Subscript(_, items) => items.first().is_some_and(is_float),
        Expr::Union(members) => {
            members.iter().any(is_float) && !members.iter().any(|member| {
                *member == Expr::name("StrictInt")
                    || matches!(member, Expr::Subscript(name, _) if **name == Expr::name("Literal"))
            })
        }
        _ => false,
    }
}

fn size_limits(own: &Object) -> Vec<Expr> {
    let least = count(own, "minProperties").filter(|least| *least > 0);
    let most = count(own, "maxProperties");
    [("min_length", least), ("max_length", most)]
        .into_iter()
        .filter_map(|(name, limit)| Some(Expr::keyword(name, Expr::text(limit?.to_string()))))
        .collect()
}

fn config(extra: &Extra, has_alias: bool, schema: &Object) -> Vec<Expr> {
    let mut config = Vec::new();
    match extra {
        Extra::Ignore => {}
        Extra::Allow | Extra::Typed(_) => {
            config.push(Expr::keyword("extra", Expr::text("\"allow\"")));
        }
        Extra::Forbid => config.push(Expr::keyword("extra", Expr::text("\"forbid\""))),
    }
    if has_alias {
        // What a model writes is what the schema calls it by, as what it reads is.
        config.push(Expr::keyword("serialize_by_alias", Expr::text("True")));
    }
    let mut notes = Vec::new();
    if let Some(examples) = examples(schema) {
        notes.push((Expr::string("examples"), examples));
    }
    if schema.get("deprecated") == Some(&Value::Bool(true)) {
        notes.push((Expr::string("deprecated"), Expr::text("True")));
    }
    notes.extend(extra_notes(schema));
    if !notes.is_empty() {
        config.push(Expr::keyword("json_schema_extra", Expr::Dict(notes)));
    }
    config
}
