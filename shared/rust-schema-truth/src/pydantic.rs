//! Pydantic models from a document.
//!
//! Every schema becomes a type. An object with properties is a `BaseModel`, and anything else an
//! annotation: `Annotated[str, Field(min_length=1)]`. What a type cannot say is checked beside it,
//! on the input as it came: in a model by a validator, elsewhere by a predicate. Every check is
//! Pydantic's own, so every message is too.

mod check;
mod model;
mod node;
mod scalar;
mod union;

use std::rc::Rc;

use indexmap::IndexMap;
use rustc_hash::{FxBuildHasher, FxHashMap, FxHashSet};

use check::Applicators;
use node::{Attributes, Fields, Node};

use crate::document::{Document, alias_of, name_of};
use crate::json::{Object, Value};
use crate::module::Module;
use crate::name::pascal_case;
use crate::python::{Expr, Statement};
use crate::schema::{Types, accepts_everything, constraints, object, text};

/// The name of a root that has no title.
const UNTITLED: &str = "Model";

pub fn generate(document: Document) -> String {
    let mut generator = Generator::new(document);
    generator.tag_children();
    let pointers = generator.in_order();
    generator.started.extend(pointers.iter().cloned());
    for pointer in &pointers {
        generator.declare(pointer, &[]);
    }
    generator.module.write()
}

struct Generator {
    definitions: Object,
    /// The Python name of each definition, by its pointer.
    names: IndexMap<Rc<str>, String, FxBuildHasher>,
    /// The definitions that are declared, or have their turn.
    started: FxHashSet<Rc<str>>,
    /// Whether each definition is a model, once that is known.
    models: FxHashMap<Rc<str>, bool>,
    /// What is gathered of each definition, the fields it has, and their attributes, once they are
    /// known.
    nodes: FxHashMap<Rc<str>, Rc<Node>>,
    fields: FxHashMap<Rc<str>, Rc<Fields>>,
    attributes: FxHashMap<Rc<str>, Rc<Attributes>>,
    /// The names of the declared types that keep a JSON value as it is.
    plain: FxHashSet<String>,
    /// The names of the declared types that are `None`.
    nothing: FxHashSet<String>,
    /// The names of the declared classes.
    classes: FxHashSet<String>,
    /// The circle each type is in that holds itself, by any number of steps, by its name.
    circles: FxHashMap<String, usize>,
    /// The models that are being declared, for one that holds itself to be named in it.
    open: Vec<(Node, Applicators, String)>,
    /// The validators that hand a value back as it came.
    keeping: Vec<Expr>,
    module: Module,
}

/// Where a schema stands, which is what its model is named after when nothing names it.
#[derive(Clone, Debug, Default)]
struct Place {
    name: String,
    /// The pointer, when the schema is a definition, whose name is already taken.
    definition: Option<Rc<str>>,
    /// The definition that is being declared, and those that are written out in it around here.
    within: Vec<Rc<str>>,
}

impl Place {
    /// A schema inside this one. One with a title is called by it.
    fn nested(&self, schema: &Value, suffix: &str) -> Self {
        let title = schema.as_object().and_then(|schema| text(schema, "title"));
        self.renamed(title.map_or_else(|| format!("{}{suffix}", self.name), pascal_case))
    }

    /// The object among the other types of this schema. The name of a definition is that of the
    /// whole type, so the model cannot have it.
    fn member(&self) -> Self {
        let suffix = if self.definition.is_some() { "Object" } else { "" };
        self.renamed(format!("{}{suffix}", self.name))
    }

    /// A schema that is only checked against. Its model is private to the module.
    fn private(&self, suffix: &str) -> Self {
        self.renamed(format!("_{}{suffix}", self.name.trim_start_matches('_')))
    }

    fn renamed(&self, name: String) -> Self {
        Self { name, definition: None, within: self.within.clone() }
    }
}

impl Generator {
    fn new(document: Document) -> Self {
        let mut spelled = FxHashSet::default();
        let mut builtins = vec!["dict", "list", "str"];
        for schema in document.definitions.values() {
            visit(schema, &mut |schema| {
                let properties = object(schema, "properties").into_iter().flat_map(Object::keys);
                spelled.extend(properties.cloned());
                builtins.extend((text(schema, "format") == Some("binary")).then_some("bytes"));
                let is_tuple = schema.contains_key("prefixItems")
                    || matches!(schema.get("items"), Some(Value::Array(_)));
                builtins.extend(is_tuple.then_some("tuple"));
            });
        }
        let mut module = Module::new(spelled, builtins);
        let mut names =
            IndexMap::with_capacity_and_hasher(document.definitions.len(), FxBuildHasher);
        let root = document.definitions.get("");
        // A root that says nothing but which definition it is needs no name of its own, unless
        // its title is another; one that only holds definitions is no type at all.
        let is_only_a_holder =
            document.definitions.len() > 1 && root.is_some_and(accepts_everything);
        if let Some(Value::Object(root)) = root.filter(|_| !is_only_a_holder) {
            let title = text(root, "title").map(pascal_case);
            let target = alias_of(root).map(|pointer| pascal_case(&name_of(pointer)));
            if target.is_none() || title.is_some() && title != target {
                let name = module.declare(&title.unwrap_or_else(|| UNTITLED.to_owned()));
                names.insert(Rc::from(""), name);
            }
        } else if !is_only_a_holder {
            names.insert(Rc::from(""), module.declare(UNTITLED));
        }
        for pointer in document.definitions.keys().filter(|pointer| !pointer.is_empty()) {
            let name = module.declare(&pascal_case(&name_of(pointer)));
            names.insert(Rc::clone(pointer), name);
        }
        Self {
            definitions: document.definitions,
            names,
            started: FxHashSet::default(),
            models: FxHashMap::default(),
            nodes: FxHashMap::default(),
            fields: FxHashMap::default(),
            attributes: FxHashMap::default(),
            plain: FxHashSet::default(),
            nothing: FxHashSet::default(),
            classes: FxHashSet::default(),
            circles: FxHashMap::default(),
            open: Vec::new(),
            keeping: Vec::new(),
            module,
        }
    }

    /// The definitions, each after those it names, so that what it has to know of them is known.
    /// Only definitions that name each other in a circle have to do without, and those circles are
    /// found on the way (by Tarjan's algorithm, without its recursion).
    fn in_order(&mut self) -> Vec<Rc<str>> {
        let mut ordered: Vec<Rc<str>> = Vec::with_capacity(self.definitions.len());
        // The definitions each one names, and the earliest that it comes back to.
        let mut named: FxHashMap<&str, Vec<&str>> = FxHashMap::default();
        let mut earliest: FxHashMap<&str, usize> = FxHashMap::default();
        let mut open: Vec<&str> = Vec::new();
        // Every definition twice: to look at what it names, and to take its turn after that.
        let mut next: Vec<(&str, Option<usize>)> =
            self.definitions.keys().rev().map(|pointer| (pointer.as_ref(), None)).collect();
        while let Some((pointer, turn)) = next.pop() {
            let Some((key, schema)) = self.definitions.get_key_value(pointer) else { continue };
            let Some(place) = turn else {
                if !named.contains_key(pointer) {
                    let mut found = Vec::new();
                    visit(schema, &mut |schema| found.extend(text(schema, "$ref")));
                    earliest.insert(pointer, open.len());
                    next.push((pointer, Some(open.len())));
                    next.extend(found.iter().rev().map(|pointer| (*pointer, None)));
                    open.push(pointer);
                    named.insert(pointer, found);
                }
                continue;
            };
            ordered.push(Rc::clone(key));
            let named = named.get(pointer).map_or_default(Vec::as_slice);
            let first = named.iter().filter_map(|pointer| earliest.get(pointer)).min();
            let first = first.map_or(place, |first| place.min(*first));
            earliest.insert(pointer, first);
            if first < place {
                continue;
            }
            let circle = open.split_off(place);
            let is_circle = circle.len() > 1 || named.contains(&pointer);
            for pointer in circle {
                earliest.remove(pointer);
                if let Some(name) = self.names.get(pointer).filter(|_| is_circle) {
                    self.circles.insert(name.clone(), ordered.len());
                }
            }
        }
        ordered
    }

    /// The circle of the definition that a schema is written in.
    fn circle_at(&self, place: &Place) -> Option<usize> {
        let pointer = place.within.first()?;
        let name = self.names.get(pointer.strip_suffix("#base").unwrap_or(pointer))?;
        self.circles.get(name).copied()
    }

    /// Whether a type names one that is in the same circle as the place, and is not whole yet when
    /// the module gets there.
    fn is_circular_in(&self, value: &Expr, place: &Place) -> bool {
        let Some(circle) = self.circle_at(place) else { return false };
        let mut names = Vec::new();
        value.names(true, &mut names);
        names.iter().any(|(name, _)| self.circles.get(*name) == Some(&circle))
    }

    /// The type of a definition by its name. One that generating has made is declared first.
    fn reference(&mut self, pointer: &Rc<str>) -> Expr {
        self.start(pointer, &[]);
        if let Some(name) = self.names.get(pointer) {
            // `None | None` is an error to Python, so `null` is never written by another name.
            let is_none = self.nothing.contains(name);
            return if is_none { Expr::text("None") } else { Expr::name(name.clone()) };
        }
        // The root, when it is another name for a definition, or holds nothing.
        let target = self.definitions.get(pointer).and_then(Value::as_object).and_then(alias_of);
        target
            .filter(|target| *target != pointer)
            .and_then(|target| self.names.get(target))
            .map_or_else(|| Expr::name("Any"), |name| Expr::name(name.clone()))
    }

    /// Declares a definition that generating has made, unless it is declared already.
    fn start(&mut self, pointer: &Rc<str>, around: &[Rc<str>]) {
        if self.started.insert(Rc::clone(pointer)) {
            self.declare(pointer, around);
        }
    }

    /// Declares a definition. The ones `around` it are being written out where it was made.
    fn declare(&mut self, pointer: &Rc<str>, around: &[Rc<str>]) {
        let Some(name) = self.names.get(pointer).cloned() else { return };
        let schema = self.definitions.get(pointer).cloned().unwrap_or(Value::Bool(true));
        let place = Place {
            name: name.clone(),
            definition: Some(Rc::clone(pointer)),
            within: if around.is_empty() { vec![Rc::clone(pointer)] } else { around.to_vec() },
        };
        let mut value = if self.is_circular(pointer) {
            Expr::name("Any")
        } else {
            self.described(&schema, &place, Types::ALL)
        };
        if matches!(&value, Expr::Name(own) if own.as_ref() == name) {
            // A model has declared itself, under the name. A union of itself says nothing.
            if self.classes.contains(&name) {
                return;
            }
            value = Expr::name("Any");
        }
        if value == Expr::text("None") {
            self.nothing.insert(name.clone());
        }
        if self.is_plain(&value) {
            self.plain.insert(name.clone());
        }
        let target = name.clone();
        let statement = Statement::Assign { target, annotation: None, value: Some(value) };
        self.module.push(name, statement);
    }

    /// Whether a definition is only ever another name for itself, which says nothing.
    fn is_circular(&self, pointer: &str) -> bool {
        self.target(pointer).is_none()
    }

    /// The definition a pointer comes to through those that only name another.
    fn target(&self, pointer: &str) -> Option<Rc<str>> {
        let (mut pointer, mut schema) = self.definitions.get_key_value(pointer)?;
        // A name that leads back to itself is passed over at most as often as there are names.
        for _ in 0..self.definitions.len() {
            match schema.as_object().and_then(alias_of) {
                Some(next) => (pointer, schema) = self.definitions.get_key_value(next)?,
                None => return Some(Rc::clone(pointer)),
            }
        }
        None
    }

    /// The type of a schema, with what the schema says about itself for a reader.
    fn described(&mut self, schema: &Value, place: &Place, context: Types) -> Expr {
        let value = self.schema(schema, place, context);
        let notes = self.notes(schema, &value, false);
        if notes.is_empty() { value } else { annotated(value, vec![Expr::call("Field", notes)]) }
    }

    /// The type of a schema, for a value that is one of the `context` types: a schema that does
    /// not say its type takes it from the one around it.
    fn schema(&mut self, schema: &Value, place: &Place, context: Types) -> Expr {
        match schema {
            Value::Bool(false) => never(),
            Value::Object(schema) => {
                if let Some(pointer) = alias_of(schema) {
                    return self.reference(pointer);
                }
                let mut node = match &place.definition {
                    Some(pointer) => Rc::unwrap_or_clone(self.node_at(pointer)),
                    None => self.node(schema, &[]),
                };
                let inside = std::mem::take(&mut node.inside);
                if inside.is_empty() {
                    return self.emit(node, schema, place, context);
                }
                // A definition is written out where something is beside it, but not for being
                // nullable.
                if node.is_nullable && is_alias_but_for_null(schema)
                    || self.is_endless(&inside, place)
                {
                    return self.by_name(schema, place, context);
                }
                let within = [place.within.as_slice(), &inside].concat();
                self.emit(node, schema, &Place { within, ..place.clone() }, context)
            }
            _ => self.anything(context),
        }
    }

    /// Whether writing definitions out in a place would not end: one inside itself never does, and
    /// those that hold each other are so many ways into each other that only the first is taken.
    fn is_endless(&self, pointers: &[Rc<str>], place: &Place) -> bool {
        let is_circular = |pointer: &Rc<str>| {
            self.names.get(pointer).is_some_and(|name| self.circles.contains_key(name))
        };
        pointers.iter().any(|pointer| {
            place.within.contains(pointer) || place.within.len() > 1 && is_circular(pointer)
        })
    }

    /// What a schema says for a reader, as arguments of `Field`. A model has its description as
    /// its docstring, and its examples in its configuration. Only a field is `deprecated`: Pydantic
    /// warns of the argument anywhere else.
    fn notes(&self, schema: &Value, value: &Expr, is_field: bool) -> Vec<Expr> {
        let Some(schema) = schema.as_object() else { return Vec::new() };
        let is_own_model = alias_of(schema).is_none()
            && matches!(value, Expr::Name(name) if self.classes.contains(name.as_ref()));
        if is_own_model {
            return Vec::new();
        }
        let mut notes = Vec::new();
        if let Some(description) = text(schema, "description").filter(|text| !text.is_empty()) {
            notes.push(Expr::keyword("description", Expr::string(description)));
        }
        if let Some(examples) = examples(schema) {
            notes.push(Expr::keyword("examples", examples));
        }
        let mut extra = extra_notes(schema);
        if schema.get("deprecated") == Some(&Value::Bool(true)) {
            if is_field {
                notes.push(Expr::keyword("deprecated", Expr::text("True")));
            } else {
                extra.insert(0, (Expr::string("deprecated"), Expr::text("True")));
            }
        }
        if !extra.is_empty() {
            notes.push(Expr::keyword("json_schema_extra", Expr::Dict(extra)));
        }
        notes
    }

    /// Whether a type keeps a JSON value as it is, so that a check reads the same before and
    /// after it: a model and a date do not.
    fn is_plain(&self, value: &Expr) -> bool {
        const PLAIN: [&str; 7] =
            ["Any", "Literal", "StrictBool", "StrictFloat", "StrictInt", "EmailStr", "str"];
        match value {
            Expr::Name(name) => {
                PLAIN.contains(&name.as_ref()) || self.plain.contains(name.as_ref())
            }
            Expr::Text(text) => text == "None",
            Expr::Union(members) => members.iter().all(|member| self.is_plain(member)),
            Expr::Subscript(value, items) => match (value.as_ref(), items.as_slice()) {
                (Expr::Name(name), _) if name == "Literal" => true,
                (Expr::Name(name), [value, rest @ ..]) if name == "Annotated" => {
                    self.is_plain(value) && !rest.iter().any(is_before_validator)
                }
                (Expr::Name(name), items) if ["list", "dict"].contains(&name.as_ref()) => {
                    items.iter().all(|item| self.is_plain(item))
                }
                _ => false,
            },
            _ => false,
        }
    }
}

/// Whether a schema is a definition or `null`: `{ "allOf": [{ "$ref": … }], "nullable": true }`.
fn is_alias_but_for_null(schema: &Object) -> bool {
    let mut constraints = constraints(schema);
    constraints.shift_remove("nullable");
    alias_of(&constraints).is_some()
}

/// `Annotated[…]`, or the one there already is with more to it.
fn annotated(value: Expr, metadata: Vec<Expr>) -> Expr {
    if metadata.is_empty() {
        return value;
    }
    match value {
        Expr::Subscript(name, mut items) if *name == Expr::name("Annotated") => {
            for more in metadata {
                match (items.last_mut(), more) {
                    (Some(Expr::Call(last, arguments)), Expr::Call(function, more))
                        if *last == function && *function == Expr::name("Field") =>
                    {
                        arguments.extend(more);
                    }
                    (_, more) => items.push(more),
                }
            }
            Expr::Subscript(name, items)
        }
        value => {
            let mut items = vec![value];
            items.extend(metadata);
            Expr::subscript("Annotated", items)
        }
    }
}

fn is_before_validator(value: &Expr) -> bool {
    matches!(value, Expr::Call(function, _) if **function == Expr::name("BeforeValidator"))
}

fn predicate(test: Expr) -> Expr {
    Expr::call("Predicate", vec![test])
}

/// The type of no value. Pydantic has none, so it is a check that nothing passes.
fn never() -> Expr {
    annotated(Expr::name("Any"), vec![predicate(Expr::Lambda(Box::new(Expr::text("False"))))])
}

/// The values of a `Literal`.
fn literals(value: &mut Expr) -> Option<&mut Vec<Expr>> {
    match value {
        Expr::Subscript(name, values) if **name == Expr::name("Literal") => Some(values),
        _ => None,
    }
}

/// Whether a type is a `Literal` with a number or a boolean among its values.
fn lists_a_number(value: &Expr) -> bool {
    matches!(value, Expr::Subscript(name, values) if **name == Expr::name("Literal")
        && !values.iter().all(|value| matches!(value, Expr::Text(text) if text.starts_with(['"', '\'']))))
}

/// The members of a union, each once, the ones that are unions themselves taken apart, and `None`
/// last.
fn union_of(members: impl IntoIterator<Item = Expr>) -> Expr {
    let none = Expr::text("None");
    let mut found: Vec<Expr> = Vec::new();
    for member in members {
        let members = if let Expr::Union(members) = member { members } else { vec![member] };
        for mut member in members {
            if member == never() || found.contains(&member) {
                continue;
            }
            // The values of two literals are those of one.
            let known = found.iter_mut().find_map(literals);
            match (literals(&mut member), known) {
                (Some(values), Some(known)) => {
                    values.retain(|value| !known.contains(value));
                    known.append(values);
                }
                _ => found.push(member),
            }
        }
    }
    // `1 == True` to Python, so `Literal[1]` would take `True` for its own. A type that tells the
    // two apart comes first.
    let mut names = Vec::new();
    for member in &found {
        member.names(true, &mut names);
    }
    let is_strict = names.iter().any(|(name, _)| ["StrictBool", "StrictInt"].contains(name));
    found.sort_by_key(|member| (*member == none, is_strict && lists_a_number(member)));
    if found.contains(&Expr::name("Any")) {
        return Expr::name("Any");
    }
    match found.len() {
        0 => never(),
        1 => found.swap_remove(0),
        _ => Expr::Union(found),
    }
}

fn examples(schema: &Object) -> Option<Expr> {
    match (schema.get("examples"), schema.get("example")) {
        (Some(examples @ Value::Array(_)), _) => Some(Expr::literal(examples)),
        (_, Some(example)) => Some(Expr::List(vec![Expr::literal(example)])),
        _ => None,
    }
}

/// The notes `Field` has no argument for, as entries of `json_schema_extra`.
fn extra_notes(schema: &Object) -> Vec<(Expr, Expr)> {
    ["readOnly", "writeOnly", "externalDocs"]
        .into_iter()
        .filter_map(|keyword| Some((keyword, schema.get(keyword)?)))
        .filter(|(_, value)| **value != Value::Bool(false))
        .map(|(keyword, value)| (Expr::string(keyword), Expr::literal(value)))
        .collect()
}

/// Visits every object in a schema, the schemas among them.
fn visit<'a>(schema: &'a Value, see: &mut impl FnMut(&'a Object)) {
    if let Value::Object(schema) = schema {
        see(schema);
        for value in schema.values() {
            visit(value, see);
        }
    }
    for item in schema.as_array().unwrap_or_default() {
        visit(item, see);
    }
}
