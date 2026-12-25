//! A schema with everything that applies in its place gathered: its own keywords, those of the
//! `$ref` beside them, and those of each member of `allOf`.

use std::rc::Rc;

use indexmap::IndexMap;
use rustc_hash::{FxBuildHasher, FxHashSet};

use super::Generator;
use crate::document::alias_of;
use crate::json::{Object, Value};
use crate::merge::{declared, merge};
use crate::schema::{Types, accepts_everything, array, constraints, object, required};
use crate::value::{admits, admits_null};

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub(super) struct Node {
    /// The keywords that one schema can say together, without `$ref`, `allOf` and `nullable`.
    pub own: Object,
    /// The definitions that apply as well and are models: what a model inherits from.
    pub bases: Vec<Rc<str>>,
    /// The definitions that apply as well and are none, whose keywords are among its own.
    pub inside: Vec<Rc<str>>,
    /// The schemas that apply as well and could not be merged, each to be checked on its own.
    pub also: Vec<Value>,
    pub is_nullable: bool,
}

/// A property of a model: its schema, and whether it has to be there.
pub(super) type Fields = IndexMap<Rc<str>, (Value, bool), FxBuildHasher>;

/// The attribute each property of a model is read by.
pub(super) type Attributes = IndexMap<Rc<str>, String, FxBuildHasher>;

impl Node {
    pub(super) fn types(&self) -> Types {
        let types = Types::of(&self.own);
        if self.bases.is_empty() { types } else { types.and(Types::OBJECT) }
    }

    /// The types its keywords, its values and its branches leave, `null` for being nullable aside.
    pub(super) fn value_types(&self) -> Types {
        let mut types = self.types();
        let constant = self.own.get("const").map(std::slice::from_ref);
        let values = constant.unwrap_or_else(|| array(&self.own, "enum"));
        if !values.is_empty() {
            let listed = values.iter().map(Types::of_value).fold(Types::NONE, Types::or);
            types = types.and(listed);
        }
        for keyword in ["oneOf", "anyOf"] {
            let branches = array(&self.own, keyword).iter().map(Value::as_object);
            let branches: Option<Vec<&Object>> = branches
                .map(|branch| branch.filter(|branch| !branch.contains_key("$ref")))
                .collect();
            if let Some(branches) = branches.filter(|branches| !branches.is_empty()) {
                types = types.and(branches.into_iter().map(Types::of).fold(Types::NONE, Types::or));
            }
        }
        types
    }

    /// The types it allows, `null` among them when it is nullable.
    pub(super) fn allowed(&self) -> Types {
        let types = self.value_types();
        if self.is_nullable { types.or(Types::NULL) } else { types }
    }

    fn inherit(&mut self, base: Rc<str>) {
        if !self.bases.contains(&base) {
            self.bases.push(base);
        }
    }

    fn absorb(&mut self, mut other: Self) {
        self.inside.append(&mut other.inside);
        self.is_nullable |= other.is_nullable;
        // `unevaluatedProperties` of a member is about what the member itself has looked at. Said
        // of its own properties alone, that is `additionalProperties`.
        if let Some(rest) = other.own.shift_remove("unevaluatedProperties") {
            let looks_further = !other.bases.is_empty()
                || !other.also.is_empty()
                || ["anyOf", "dependentSchemas", "if", "oneOf"]
                    .iter()
                    .any(|keyword| other.own.contains_key(*keyword));
            if looks_further && !accepts_everything(&rest) {
                other.own.insert(Rc::from("unevaluatedProperties"), rest);
                self.also.push(other.into_schema());
                return;
            }
            other.own.entry(Rc::from("additionalProperties")).or_insert(rest);
        }
        other.bases.into_iter().for_each(|base| self.inherit(base));
        self.also.extend(other.also);
        if let Some(own) = merge(&self.own, &other.own) {
            self.own = own;
        } else {
            let is_nullable = other.is_nullable;
            self.also.push(Self { own: other.own, is_nullable, ..Self::default() }.into_schema());
        }
    }

    /// The node as one schema again.
    pub(super) fn into_schema(self) -> Value {
        let references = self.bases.iter().map(Value::reference);
        let mut members: Vec<Value> = references.chain(self.also).collect();
        if !self.own.is_empty() {
            members.push(Value::from(self.own));
        }
        match (members.len(), self.is_nullable) {
            (1, false) => members.swap_remove(0),
            (_, false) => Value::all_of(members),
            (_, true) => {
                Value::object([("allOf", Value::from(members)), ("nullable", Value::Bool(true))])
            }
        }
    }
}

impl Generator {
    /// Gathers a schema. `path` is the definitions it is already inside of in place: one that
    /// applies to itself adds nothing, and is not followed again.
    pub(super) fn node(&mut self, schema: &Object, path: &[Rc<str>]) -> Node {
        let mut own = constraints(schema);
        let is_nullable = own.shift_remove("nullable") == Some(Value::Bool(true));
        let reference = own.shift_remove("$ref");
        let members = own.shift_remove("allOf");
        let mut node = Node { own, is_nullable, ..Node::default() };
        if let Some(target) = reference.as_ref().and_then(Value::as_str)
            && let Some(target) = self.target(target)
        {
            self.join(&mut node, &target, path);
        }
        for member in members.as_ref().and_then(Value::as_array).unwrap_or_default() {
            match member {
                Value::Object(member) => {
                    if let Some(pointer) = alias_of(member) {
                        if let Some(target) = self.target(pointer) {
                            self.join(&mut node, &target, path);
                        }
                    } else {
                        let inner = self.node(member, path);
                        node.absorb(inner);
                    }
                }
                Value::Bool(true) => {}
                member => node.also.push(member.clone()),
            }
        }
        // What is nullable in part is so as a whole when no other part refuses `null`.
        node.is_nullable =
            is_nullable || node.is_nullable && admits_null(&self.definitions, schema);
        node
    }

    /// The values a gathered schema lists, without those the rest of it refuses. What is left of
    /// the node is what only Pydantic can hold them to.
    pub(super) fn listed(&self, node: &mut Node) -> Option<Vec<Value>> {
        let mut own = std::mem::take(&mut node.own);
        let mut values = match (own.shift_remove("const"), own.shift_remove("enum")) {
            (Some(value), _) => vec![value],
            (None, Some(Value::Array(values))) => values.to_vec(),
            _ => {
                node.own = own;
                return None;
            }
        };
        let bases = std::mem::take(&mut node.bases);
        let mut held = std::mem::take(&mut node.also);
        held.push(Node { own, bases, ..Node::default() }.into_schema());
        for schema in held {
            let answer = |value: &Value| admits(&self.definitions, &schema, value);
            values.retain(|value| answer(value) != Some(false));
            if !values.iter().all(|value| answer(value) == Some(true)) {
                node.also.push(schema);
            }
        }
        Some(values)
    }

    /// Adds a definition that applies as well: as a base when it is a model, and its keywords
    /// otherwise.
    fn join(&mut self, node: &mut Node, pointer: &Rc<str>, path: &[Rc<str>]) {
        if path.contains(pointer) {
            return;
        }
        if self.is_model(pointer) {
            node.inherit(Rc::clone(pointer));
            return;
        }
        let Some(schema) = self.definitions.get(pointer).cloned() else { return };
        let Value::Object(schema) = schema else {
            if schema == Value::Bool(false) {
                node.also.push(schema);
            }
            return;
        };
        node.inside.push(Rc::clone(pointer));
        let path = [path, std::slice::from_ref(pointer)].concat();
        let mut inner = self.node(&schema, &path);
        // A union of models that each extend it (`Pet` is one of `Cat` and `Dog`, and `Cat` is a
        // `Pet`): what they extend is the part they share.
        if let Some(keyword) = self.distributed(&inner) {
            let is_circular = array(&inner.own, keyword).iter().any(|branch| {
                let pointer = branch.as_object().and_then(alias_of);
                pointer.is_some_and(|pointer| path.contains(pointer))
            });
            if is_circular {
                inner.own.shift_remove(keyword);
                inner.own.shift_remove("discriminator");
                match self.shared(pointer, inner) {
                    Value::Object(schema) => {
                        if let Some(Value::String(base)) = schema.get("$ref") {
                            node.inherit(Rc::clone(base));
                        } else {
                            let inner = self.node(&schema, &path);
                            node.absorb(inner);
                        }
                    }
                    schema => node.also.push(schema),
                }
                return;
            }
        }
        node.absorb(inner);
    }

    /// What is gathered of a definition by itself.
    pub(super) fn node_at(&mut self, pointer: &Rc<str>) -> Rc<Node> {
        if let Some(node) = self.nodes.get(pointer) {
            return Rc::clone(node);
        }
        let schema = self.definitions.get(pointer).cloned();
        let schema = schema.as_ref().and_then(Value::as_object);
        let node = schema.map(|schema| self.node(schema, std::slice::from_ref(pointer)));
        let node = Rc::new(node.unwrap_or_default());
        self.nodes.insert(Rc::clone(pointer), Rc::clone(&node));
        node
    }

    /// Whether a definition is declared as a class, which another model can inherit from.
    pub(super) fn is_model(&mut self, pointer: &Rc<str>) -> bool {
        if let Some(known) = self.models.get(pointer) {
            return *known;
        }
        self.models.insert(Rc::clone(pointer), false);
        // Definitions that apply to each other all say the same, and none is the base of another.
        let is_model = !self.extends(pointer, pointer) && {
            let node = self.node_at(pointer);
            self.is_class(&node)
        };
        self.models.insert(Rc::clone(pointer), is_model);
        is_model
    }

    /// Whether the type of a gathered schema is a class by itself.
    pub(super) fn is_class(&mut self, node: &Node) -> bool {
        !node.is_nullable
            && node.value_types() == Types::OBJECT
            && (declared(&node.own).next().is_some() || !node.bases.is_empty())
            && !node.own.contains_key("enum")
            && !node.own.contains_key("const")
            && self.distributed(node).is_none()
    }

    /// The combinator whose branches a schema is told apart into: `oneOf` or `anyOf`, when there
    /// is nothing beside it, when a branch has a property the schema does not declare, or when
    /// the rest of a schema that is no object fits into every branch. The other combinators only
    /// check the input.
    pub(super) fn distributed(&mut self, node: &Node) -> Option<&'static str> {
        let is_object = node.types().contains(Types::OBJECT);
        ["oneOf", "anyOf"].into_iter().find(|keyword| {
            let branches = array(&node.own, keyword);
            if branches.is_empty() {
                return false;
            }
            let is_alone = node.bases.is_empty()
                && node.also.is_empty()
                && node
                    .own
                    .keys()
                    .all(|key| [keyword, "type", "discriminator"].contains(&key.as_ref()));
            if is_alone {
                return true;
            }
            if !is_object {
                let mut rest = node.own.clone();
                rest.shift_remove(*keyword);
                return branches.iter().all(|branch| {
                    branch.as_object().is_some_and(|branch| {
                        alias_of(branch).is_none() && merge(&rest, branch).is_some()
                    })
                });
            }
            let mut known: FxHashSet<Rc<str>> = self.fields_of(node).into_keys().collect();
            let mut found = FxHashSet::default();
            for branch in branches {
                self.names_in_place(branch, &mut found);
            }
            found.retain(|name| known.insert(Rc::clone(name)));
            !found.is_empty()
        })
    }

    /// The names of the properties a schema and what applies in its place declare.
    pub(super) fn names_in_place(&self, schema: &Value, found: &mut FxHashSet<Rc<str>>) {
        self.in_place(schema, &mut FxHashSet::default(), &mut |schema| {
            found.extend(object(schema, "properties").into_iter().flat_map(Object::keys).cloned());
        });
    }

    /// Visits a schema and every schema that applies in its place.
    pub(super) fn in_place(
        &self,
        schema: &Value,
        seen: &mut FxHashSet<Rc<str>>,
        visit: &mut impl FnMut(&Object),
    ) {
        let Value::Object(schema) = schema else { return };
        visit(schema);
        if let Some(Value::String(pointer)) = schema.get("$ref")
            && seen.insert(Rc::clone(pointer))
            && let Some(schema) = self.definitions.get(pointer)
        {
            self.in_place(schema, seen, visit);
        }
        for keyword in ["allOf", "anyOf", "oneOf"] {
            for member in array(schema, keyword) {
                self.in_place(member, seen, visit);
            }
        }
        for keyword in ["if", "then", "else"] {
            if let Some(member) = schema.get(keyword) {
                self.in_place(member, seen, visit);
            }
        }
        for keyword in ["dependentSchemas", "dependencies"] {
            for member in object(schema, keyword).into_iter().flat_map(Object::values) {
                self.in_place(member, seen, visit);
            }
        }
    }

    /// The fields a model has: those of its bases, and its own.
    pub(super) fn fields_of(&mut self, node: &Node) -> Fields {
        let mut fields = Fields::default();
        for base in &node.bases {
            for (name, (schema, is_required)) in self.fields_at(base).iter() {
                let field =
                    fields.entry(Rc::clone(name)).or_insert_with(|| (schema.clone(), false));
                if field.0 != *schema {
                    field.0 = Value::all_of(vec![field.0.clone(), schema.clone()]);
                }
                field.1 |= is_required;
            }
        }
        for (name, schema) in object(&node.own, "properties").into_iter().flatten() {
            let field = fields.entry(Rc::clone(name)).or_insert_with(|| (schema.clone(), false));
            if field.0 != *schema {
                field.0 = Value::all_of(vec![field.0.clone(), schema.clone()]);
            }
        }
        // A property that is only required is held to what the schema says of the others.
        let others = ["additionalProperties", "unevaluatedProperties"]
            .iter()
            .find_map(|keyword| node.own.get(*keyword))
            .filter(|_| !node.own.contains_key("patternProperties"));
        for name in required(&node.own) {
            let schema = || (others.cloned().unwrap_or(Value::Bool(true)), true);
            fields.entry(Rc::from(name)).or_insert_with(schema).1 = true;
        }
        fields
    }

    /// The fields of a definition that is a model.
    pub(super) fn fields_at(&mut self, pointer: &Rc<str>) -> Rc<Fields> {
        if let Some(fields) = self.fields.get(pointer) {
            return Rc::clone(fields);
        }
        let node = self.node_at(pointer);
        let fields = Rc::new(self.fields_of(&node));
        self.fields.insert(Rc::clone(pointer), Rc::clone(&fields));
        fields
    }

    /// What is left of a definition without its union, as a definition of its own: the base the
    /// models of the union share. A schema that is no class is returned as it is.
    pub(super) fn shared(&mut self, pointer: &str, rest: Node) -> Value {
        let base: Rc<str> = Rc::from(format!("{pointer}#base"));
        let reference = Value::reference(&base);
        if self.definitions.contains_key(&base) {
            return reference;
        }
        let is_class = declared(&rest.own).next().is_some() && self.is_class(&rest);
        let name = self.names.get(pointer).map(|name| format!("{name}Base"));
        let schema = rest.into_schema();
        // Inside of a model with the same base, a new one would hide that the model holds itself.
        let mut around = self.open.iter().flat_map(|(node, ..)| &node.bases);
        if let Some(base) = around.find(|base| self.definitions.get(*base) == Some(&schema)) {
            return Value::reference(base);
        }
        match name {
            Some(name) if is_class => {
                self.definitions.insert(Rc::clone(&base), schema);
                let name = self.module.declare_nested(&name);
                self.names.insert(base, name);
                reference
            }
            _ => schema,
        }
    }
}
