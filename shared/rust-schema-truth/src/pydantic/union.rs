//! `oneOf` and `anyOf`.

use std::rc::Rc;

use rustc_hash::FxHashSet;

use super::check::accepts;
use super::node::{Fields, Node};
use super::{Generator, Place, annotated, is_alias_but_for_null, predicate, union_of};
use crate::document::{alias_of, name_of};
use crate::json::{Object, Value};
use crate::name::{attribute, is_reserved_field, pascal_case};
use crate::python::Expr;
use crate::schema::{ABOUT_OBJECTS, Types, array, is_same, object, tag, text};

impl Generator {
    /// A schema told apart into the branches of a combinator, each with the rest of the schema.
    pub(super) fn distribute(
        &mut self,
        mut node: Node,
        keyword: &str,
        place: &Place,
        types: Types,
    ) -> Expr {
        let Some(Value::Array(branches)) = node.own.shift_remove(keyword) else {
            return union_of([]);
        };
        let allowed = if node.is_nullable { types.or(Types::NULL) } else { types };
        let discriminator = node.own.shift_remove("discriminator");
        // What no part of the schema has looked at is only known in a branch.
        let unevaluated = node.own.shift_remove("unevaluatedProperties");
        let is_alone = node.bases.is_empty()
            && node.also.is_empty()
            && node.own.keys().all(|keyword| keyword.as_ref() == "type");
        let tag = discriminator
            .as_ref()
            .and_then(Value::as_object)
            .and_then(|discriminator| text(discriminator, "propertyName"))
            .map(str::to_owned);
        let is_about_objects = node.bases.is_empty()
            && node.also.is_empty()
            && node.own.keys().all(|keyword| ABOUT_OBJECTS.contains(&keyword.as_ref()));
        let rest = if is_alone { None } else { Some(self.rest(node, place)) };
        let mapping =
            discriminator.as_ref().and_then(|value| object(value.as_object()?, "mapping"));
        let branches: Vec<(Value, String)> = (1_usize..)
            .zip(branches.iter())
            .map(|(number, branch)| {
                let suffix = self.branch_name(branch, tag.as_deref());
                let suffix = suffix.unwrap_or_else(|| number.to_string());
                let mapped = tag.as_deref().and_then(|tag| self.mapped(branch, tag, mapping?));
                // A branch that extends the rest of the schema already has it, and what the rest
                // says of an object says nothing of a branch that is none.
                let is_object = branch
                    .as_object()
                    .is_none_or(|branch| !Types::of(branch).and(Types::OBJECT).is_empty());
                // A definition brings its own types, which the `type` beside the union narrows.
                let is_wider = is_alone
                    && branch.as_object().is_some_and(|branch| {
                        (alias_of(branch).is_some() || is_alias_but_for_null(branch))
                            && !allowed.contains(self.node(branch, &[]).allowed())
                    });
                let narrow = is_wider.then(|| Value::object([("type", allowed.to_value())]));
                let pointer = |schema: &'_ Value| schema.as_object().and_then(alias_of).cloned();
                let rest = rest.iter().filter(|rest| {
                    let has_rest = pointer(branch)
                        .zip(pointer(rest))
                        .is_some_and(|(branch, rest)| self.extends(&branch, &rest));
                    !has_rest && (is_object || !is_about_objects)
                });
                let members: Vec<Value> = rest
                    .chain(narrow.iter())
                    .chain([branch])
                    .chain(mapped.iter())
                    .cloned()
                    .collect();
                let schema = match (members.as_slice(), &unevaluated) {
                    ([branch], None) => branch.clone(),
                    (_, None) => Value::all_of(members),
                    (_, Some(unevaluated)) => Value::object([
                        ("allOf", Value::from(members)),
                        ("properties", self.beside(&branches, number, keyword)),
                        ("unevaluatedProperties", unevaluated.clone()),
                    ]),
                };
                (schema, suffix)
            })
            .collect();
        self.union(&branches, place, types, keyword == "oneOf" && tag.is_none(), tag.as_deref())
    }

    /// The properties the other branches of an `anyOf` have, which a value of one branch may have
    /// as well: it can satisfy several.
    fn beside(&self, branches: &[Value], number: usize, keyword: &str) -> Value {
        let mut names = FxHashSet::default();
        let mut own = FxHashSet::default();
        for (other, branch) in (1_usize..).zip(branches).filter(|_| keyword == "anyOf") {
            let found = if other == number { &mut own } else { &mut names };
            self.names_in_place(branch, found);
        }
        let mut names: Vec<Rc<str>> = names.difference(&own).cloned().collect();
        names.sort_unstable();
        Value::from(names.into_iter().map(|name| (name, Value::Bool(true))).collect::<Object>())
    }

    /// What a branch is joined with, as a schema: a base model when it has fields.
    fn rest(&mut self, node: Node, place: &Place) -> Value {
        if let Some(pointer) = &place.definition {
            return self.shared(pointer, node);
        }
        // A schema that is no definition is made one for as long as its base needs a name.
        let pointer: Rc<str> = Rc::from(format!("#{}", place.name));
        self.names.insert(Rc::clone(&pointer), place.name.clone());
        let schema = self.shared(&pointer, node);
        self.names.shift_remove(&pointer);
        if let Some(base) = schema.as_object().and_then(alias_of) {
            self.start(base, &place.within);
        }
        schema
    }

    /// A union of schemas. When it `is_exclusive`, a value has to be exactly one of them, which is
    /// checked unless no value could be two.
    pub(super) fn union(
        &mut self,
        branches: &[(Value, String)],
        place: &Place,
        types: Types,
        is_exclusive: bool,
        tag: Option<&str>,
    ) -> Expr {
        let schemas: Vec<&Value> = branches.iter().map(|(schema, _)| schema).collect();
        let tag = self.tag(&schemas, tag);
        let overlaps = is_exclusive && tag.is_none() && self.overlap(&schemas, types);
        let members: Vec<Expr> = branches
            .iter()
            .map(|(schema, suffix)| self.described(schema, &place.nested(schema, suffix), types))
            .collect();
        let none = Expr::text("None");
        let union = match tag {
            Some(tag) if members.iter().filter(|member| **member != none).count() > 1 => {
                let field = Expr::string(&self.field_name(&tag));
                let models = members.iter().filter(|member| **member != none).cloned();
                let tagged = annotated(
                    union_of(models),
                    vec![Expr::call("Field", vec![Expr::keyword("discriminator", field)])],
                );
                union_of(
                    std::iter::once(tagged)
                        .chain(members.iter().filter(|member| **member == none).cloned()),
                )
            }
            _ => union_of(members.iter().cloned()),
        };
        if !overlaps {
            return union;
        }
        let test = self.exactly_one(members, place);
        let schemas = Value::from(schemas.into_iter().cloned().collect::<Vec<_>>());
        if self.is_predicate(("oneOf", &schemas), &union, types) {
            self.checked(union, vec![test], place)
        } else {
            self.checked_before(union, vec![test], place)
        }
    }

    /// The predicate that a value is of exactly one type.
    fn exactly_one(&mut self, members: Vec<Expr>, place: &Place) -> Expr {
        let tests = members.into_iter().map(accepts).collect();
        let branches =
            self.module.constant("", &format!("{}Branches", place.name), Expr::List(tests));
        let each = Expr::Join(vec![Expr::text("for accepts in "), branches]);
        let accepted = Expr::Comprehension(vec![Expr::text("accepts(v)"), each]);
        let count = Expr::call("sum", vec![accepted]);
        predicate(Expr::lambda(vec![count, Expr::Operator("=="), Expr::text("1")]))
    }

    /// What the model of a branch is called after the union: by its title, by its definition, by
    /// the value that tells it apart. `None` is one that only has its place.
    fn branch_name(&mut self, branch: &Value, tag: Option<&str>) -> Option<String> {
        let schema = branch.as_object()?;
        if let Some(pointer) = alias_of(schema) {
            // The pointer of the root does not say what it is called.
            let root = self.names.get(pointer).filter(|_| pointer.is_empty());
            return Some(root.cloned().unwrap_or_else(|| pascal_case(&name_of(pointer))));
        }
        let node = self.node(schema, &[]);
        let fields = self.fields_of(&node);
        let candidates: Vec<Rc<str>> =
            tag.map_or_else(|| fields.keys().cloned().collect(), |tag| vec![Rc::from(tag)]);
        candidates.into_iter().find_map(|name| match self.tag_values(&fields, &name)?.as_slice() {
            [Value::String(value)] => Some(pascal_case(value)),
            _ => None,
        })
    }

    /// Holds each model of a polymorphic base to the value its base maps to it. `Pet` is one of
    /// `Cat` and `Dog`, each of which is a `Pet`: what `Pet` says of `Cat` is said by `Cat`.
    pub(super) fn tag_children(&mut self) {
        let parents: Vec<(Rc<str>, Rc<Object>)> = self
            .definitions
            .iter()
            .filter_map(|(pointer, schema)| match schema {
                Value::Object(schema) if schema.contains_key("discriminator") => {
                    Some((Rc::clone(pointer), Rc::clone(schema)))
                }
                _ => None,
            })
            .collect();
        for (pointer, schema) in parents {
            let discriminator = object(&schema, "discriminator");
            let tag = discriminator.and_then(|discriminator| text(discriminator, "propertyName"));
            let mapping = discriminator.and_then(|discriminator| object(discriminator, "mapping"));
            let (Some(tag), Some(mapping)) = (tag, mapping) else { continue };
            for branch in ["oneOf", "anyOf"].iter().flat_map(|keyword| array(&schema, keyword)) {
                let child = branch.as_object().and_then(alias_of);
                let child = child.filter(|child| self.extends(child, &pointer));
                let Some(child) = child.and_then(|child| self.target(child)) else { continue };
                let Some(held) = self.mapped(branch, tag, mapping) else { continue };
                if let Some(Value::Object(child)) = self.definitions.get_mut(&child) {
                    let members = array(child, "allOf").iter().cloned().chain([held]).collect();
                    Rc::make_mut(child).insert(Rc::from("allOf"), Value::Array(members));
                }
                self.nodes.clear();
                self.fields.clear();
            }
        }
    }

    /// Whether a definition has everything another says, by naming it for its own place.
    pub(super) fn extends(&self, pointer: &str, base: &str) -> bool {
        // The shared part of a definition is what those that extend the definition inherit.
        let whole = base.strip_suffix("#base").unwrap_or(base);
        let mut next: Vec<&Value> = self.definitions.get(pointer).into_iter().collect();
        let mut seen: FxHashSet<&str> = FxHashSet::default();
        while let Some(schema) = next.pop() {
            let Some(schema) = schema.as_object() else { continue };
            next.extend(array(schema, "allOf"));
            if let Some(parent) = text(schema, "$ref") {
                if parent == whole {
                    return true;
                }
                if seen.insert(parent) {
                    next.extend(self.definitions.get(parent));
                }
            }
        }
        false
    }

    /// The value `discriminator.mapping` gives a branch, as a schema that holds the branch to it,
    /// when the branch does not say it itself.
    fn mapped(&mut self, branch: &Value, tag: &str, mapping: &Object) -> Option<Value> {
        let pointer = Rc::clone(alias_of(branch.as_object()?)?);
        let fields = self.branch_fields(branch);
        let is_told_apart = self.tag_values(&fields, tag).is_some_and(|values| values.len() == 1);
        if is_told_apart {
            return None;
        }
        // The mapping writes a definition as a `$ref` does, or by its bare name.
        let values: Vec<Value> = mapping
            .iter()
            .filter(|(_, target)| {
                target.as_str().is_some_and(|target| {
                    let target = target.trim_start_matches('#');
                    target == pointer.as_ref() || target == name_of(&pointer)
                })
            })
            .map(|(value, _)| Value::String(Rc::clone(value)))
            .collect();
        (!values.is_empty()).then(|| {
            let held = Value::object([("enum", Value::from(values))]);
            Value::object([
                ("properties", Value::object([(tag, held)])),
                ("required", Value::from(vec![Value::from(tag)])),
            ])
        })
    }

    fn branch_fields(&mut self, branch: &Value) -> Fields {
        let Some(schema) = branch.as_object() else { return Fields::default() };
        let node = self.node(schema, &[]);
        self.fields_of(&node)
    }

    /// The property that tells the branches apart: the one the schema names, or one every branch
    /// requires with a value no other branch has.
    fn tag(&mut self, branches: &[&Value], named: Option<&str>) -> Option<Rc<str>> {
        let models: Vec<&&Value> = branches.iter().filter(|branch| !is_null(branch)).collect();
        if models.len() < 2 {
            return None;
        }
        let mut found = Vec::with_capacity(models.len());
        for branch in models {
            let schema = branch.as_object()?;
            let node = self.node(schema, &[]);
            let target = alias_of(schema).and_then(|pointer| self.target(pointer));
            let is_model = match target {
                Some(target) => self.is_model(&target),
                None => self.is_class(&node),
            };
            if !is_model {
                return None;
            }
            let fields = self.fields_of(&node);
            found.push((node, fields));
        }
        let candidates: Vec<Rc<str>> = match named {
            Some(name) => vec![Rc::from(name)],
            None => found.first()?.1.keys().cloned().collect(),
        };
        candidates.into_iter().find(|name| {
            let mut seen = FxHashSet::default();
            let is_told_apart = found.iter().all(|(_, fields)| {
                fields.get(name).is_some_and(|(_, is_required)| *is_required)
                    && self
                        .tag_values(fields, name)
                        .is_some_and(|values| values.iter().all(|value| seen.insert(tag(value))))
            });
            // Pydantic asks for it by one attribute, which each model has to have for it.
            let attribute = self.field_name(name);
            is_told_apart
                && found.iter().all(|(node, fields)| {
                    self.attributes_of(node, fields).get(name) == Some(&attribute)
                })
        })
    }

    /// The values a field can be, when it is a `Literal` of texts and integers and no more, which is
    /// what Pydantic takes for a discriminator.
    fn tag_values(&mut self, fields: &Fields, name: &str) -> Option<Vec<Value>> {
        let (Value::Object(schema), _) = fields.get(name)? else { return None };
        let mut node = self.node(schema, &[]);
        let values = self.listed(&mut node)?;
        let is_literal = node.also.is_empty() && !node.is_nullable && !values.is_empty();
        (is_literal && values.iter().all(|value| tag(value).is_some())).then_some(values)
    }

    /// The values a schema lists, when it lists them.
    fn values_of(&mut self, schema: &Object) -> Option<Vec<Value>> {
        let mut node = self.node(schema, &[]);
        let mut values = self.listed(&mut node)?;
        values.extend(node.is_nullable.then_some(Value::Null));
        Some(values)
    }

    /// Whether a value could be of two branches.
    fn overlap(&mut self, branches: &[&Value], types: Types) -> bool {
        let tags: Option<Vec<String>> = branches
            .iter()
            .flat_map(|branch| {
                let values = branch.as_object().and_then(|branch| self.values_of(branch));
                values.map_or_else(|| vec![None], |values| values.iter().map(tag).collect())
            })
            .collect();
        if let Some(tags) = tags {
            let mut seen = FxHashSet::default();
            return !tags.into_iter().all(|tag| seen.insert(tag));
        }
        let mut others = branches.iter();
        branches.iter().any(|left| {
            others.next();
            others.clone().any(|right| !self.is_disjoint(left, right, types, 5))
        })
    }

    /// Whether no value is of both schemas, as far as their types, their values and the
    /// properties they require tell.
    fn is_disjoint(&mut self, left: &Value, right: &Value, types: Types, depth: usize) -> bool {
        if [left, right].contains(&&Value::Bool(false)) {
            return true;
        }
        let (Some(left), Some(right)) = (left.as_object(), right.as_object()) else { return false };
        // Two schemas that refer to themselves through a property would be compared for ever.
        let Some(depth) = depth.checked_sub(1) else { return false };
        let nodes = [left, right].map(|schema| self.node(schema, &[]));
        let both = nodes.iter().fold(types, |types, node| types.and(node.allowed()));
        if both.is_empty() {
            return true;
        }
        if let [Some(left), Some(right)] = [left, right].map(|schema| self.values_of(schema)) {
            return !left.iter().any(|value| right.iter().any(|other| is_same(value, other)));
        }
        if both != Types::OBJECT {
            return false;
        }
        let [left_fields, right_fields] = nodes.each_ref().map(|node| self.fields_of(node));
        let is_told_apart = left_fields.iter().any(|(name, (left, is_required))| {
            right_fields.get(name).is_some_and(|(right, is_required_too)| {
                (*is_required || *is_required_too)
                    && self.is_disjoint(left, right, Types::ALL, depth)
            })
        });
        // A closed object cannot have what the other requires and it does not declare.
        let shuts_out = |closed: &Node, own: &Fields, other: &Fields| {
            let is_closed = ["additionalProperties", "unevaluatedProperties"]
                .iter()
                .any(|keyword| closed.own.get(*keyword) == Some(&Value::Bool(false)));
            is_closed
                && !closed.own.contains_key("patternProperties")
                && other
                    .iter()
                    .any(|(name, (_, is_required))| *is_required && !own.contains_key(name))
        };
        let [left_node, right_node] = &nodes;
        is_told_apart
            || shuts_out(left_node, &left_fields, &right_fields)
            || shuts_out(right_node, &right_fields, &left_fields)
    }

    /// The name a property has as a field, before the other fields of its model are known.
    pub(super) fn field_name(&self, property: &str) -> String {
        let name = attribute(property);
        if is_reserved_field(&name) || self.module.is_taken(&name) {
            format!("{name}_")
        } else {
            name
        }
    }
}

fn is_null(schema: &Value) -> bool {
    schema.as_object().is_some_and(|schema| {
        Types::of(schema) == Types::NULL
            || schema.get("const") == Some(&Value::Null)
            || array(schema, "enum") == [Value::Null]
    })
}
