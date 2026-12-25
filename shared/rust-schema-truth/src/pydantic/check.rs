//! The keywords that hold a value to a second schema in its place, which a type has no words for:
//! `not`, `if`, a member of `allOf` that does not merge, and a union that only checks.
//!
//! Each sub-schema becomes a type like any other, and the input is held to it as it came. In a
//! model that is a validator, whose errors are those of the type; elsewhere it is a predicate.

use std::rc::Rc;

use super::node::Node;
use super::{Generator, Place, annotated, never, predicate, union_of};
use crate::json::{Object, Value};
use crate::python::{Expr, Statement};
use crate::schema::{Types, accepts_everything, constraints, is_constraint};
use crate::value::admits_null;

/// `TypeAdapter(type).validator.isinstance_python`: whether a value is of a type, as a function.
pub(super) fn accepts(value: Expr) -> Expr {
    Expr::call("TypeAdapter", vec![value]).attribute("validator").attribute("isinstance_python")
}

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub(super) struct Applicators {
    also: Vec<Value>,
    any_of: Option<Value>,
    one_of: Option<Value>,
    not: Option<Value>,
    condition: Option<(Value, Option<Value>, Option<Value>)>,
}

impl Applicators {
    pub(super) fn take(node: &mut Node) -> Self {
        let mut take = |keyword: &str| node.own.shift_remove(keyword);
        let condition = take("if");
        let (then, otherwise) = (take("then"), take("else"));
        take("discriminator");
        Self {
            any_of: take("anyOf"),
            one_of: take("oneOf"),
            not: take("not"),
            condition: condition.map(|condition| (condition, then, otherwise)),
            also: std::mem::take(&mut node.also),
        }
    }

    /// The applicators with every schema in them changed.
    pub(super) fn map(&self, mut change: impl FnMut(&Value) -> Value) -> Self {
        let mut each = |branches: &Option<Value>| {
            let branches = branches.as_ref().and_then(Value::as_array);
            branches
                .map(|branches| Value::from(branches.iter().map(&mut change).collect::<Vec<_>>()))
        };
        let (any_of, one_of) = (each(&self.any_of), each(&self.one_of));
        Self {
            any_of,
            one_of,
            also: self.also.iter().map(&mut change).collect(),
            not: self.not.as_ref().map(&mut change),
            condition: self.condition.as_ref().map(|(condition, then, otherwise)| {
                (
                    change(condition),
                    then.as_ref().map(&mut change),
                    otherwise.as_ref().map(&mut change),
                )
            }),
        }
    }

    /// The schemas a value may have to satisfy, for the names of the properties they mention.
    pub(super) fn schemas(&self) -> Vec<&Value> {
        let branches = [&self.any_of, &self.one_of]
            .into_iter()
            .flatten()
            .filter_map(Value::as_array)
            .flatten();
        let condition = self.condition.iter().flat_map(|(condition, then, otherwise)| {
            [Some(condition), then.as_ref(), otherwise.as_ref()].into_iter().flatten()
        });
        self.also.iter().chain(branches).chain(condition).collect()
    }
}

/// Whether a schema says nothing of a value that is one of the types already.
fn is_trivial(schema: &Value, types: Types) -> bool {
    accepts_everything(schema)
        || schema.as_object().is_some_and(|schema| {
            schema.keys().all(|keyword| keyword.as_ref() == "type" || !is_constraint(keyword))
                && Types::of(schema).contains(types)
        })
}

fn numbered(branches: &Value) -> Vec<(Value, String)> {
    let branches = branches.as_array().unwrap_or_default().iter().cloned();
    branches.zip((1_usize..).map(|number| number.to_string())).collect()
}

impl Generator {
    /// A type and the predicates its input passes. A type that keeps the value takes them beside
    /// it; before any other, they read the input through a validator of their own.
    pub(super) fn checked(&mut self, value: Expr, tests: Vec<Expr>, place: &Place) -> Expr {
        if tests.is_empty() || self.is_plain(&value) {
            return annotated(value, tests);
        }
        self.checked_before(value, tests, place)
    }

    /// A type whose input passes predicates before it is read.
    pub(super) fn checked_before(&mut self, value: Expr, tests: Vec<Expr>, place: &Place) -> Expr {
        let rules = Expr::call("TypeAdapter", vec![annotated(Expr::name("Any"), tests)]);
        let rules = self.module.constant("", &format!("{}Rules", place.name), rules);
        annotated(value, vec![before(rules.attribute("validate_python"))])
    }

    /// Whether a keyword can be a predicate beside a type. Pydantic does not ask one about `None`
    /// when `None` is a member of the type, so the keyword has to have nothing against `null`.
    pub(super) fn is_predicate(
        &self,
        (keyword, held): (&str, &Value),
        value: &Expr,
        types: Types,
    ) -> bool {
        let schema = Object::from_iter([(Rc::from(keyword), held.clone())]);
        *value == Expr::name("Any")
            || !types.contains(Types::NULL)
            || admits_null(&self.definitions, &schema)
    }

    /// A type whose input is held to what else applies in its place.
    pub(super) fn held(
        &mut self,
        value: Expr,
        mut applicators: Applicators,
        place: &Place,
        types: Types,
    ) -> Expr {
        // `not` has no more to say as a validator than as a predicate.
        let not = applicators.not.take_if(|schema| {
            self.is_plain(&value)
                && *schema != Value::Bool(false)
                && !is_trivial(schema, types)
                && self.is_predicate(("not", schema), &value, types)
        });
        let value = match not {
            Some(schema) => {
                let place = place.private("Not");
                let other = self.schema(&schema, &place, types);
                let tests = (other != never()).then(|| {
                    let test = self.module.constant("is_", &place.name, accepts(other));
                    let test = Expr::Call(Box::new(test), vec![Expr::text("v")]);
                    predicate(Expr::lambda(vec![Expr::text("not "), test]))
                });
                annotated(value, tests.into_iter().collect())
            }
            None => value,
        };
        let rules = self.rules(&applicators, place, types);
        let validators = self.validators(rules, place, types);
        annotated(value, validators)
    }

    /// A schema that names definitions, without writing out one that it is inside of: that one by
    /// its name, and what is beside it as a check.
    pub(super) fn by_name(&mut self, schema: &Object, place: &Place, context: Types) -> Expr {
        let mut rest = constraints(schema);
        let is_nullable = rest.shift_remove("nullable") == Some(Value::Bool(true))
            && context.contains(Types::NULL);
        let reference = rest.shift_remove("$ref").map(|pointer| Value::object([("$ref", pointer)]));
        let members = rest.shift_remove("allOf");
        let members = members.as_ref().and_then(Value::as_array).unwrap_or_default();
        let mut also: Vec<Value> = reference.into_iter().chain(members.iter().cloned()).collect();
        let nodes: Vec<Node> = also
            .iter()
            .map(|part| part.as_object().map_or_default(|part| self.node(part, &[])))
            .collect();
        let index = nodes.iter().position(|node| self.is_endless(&node.inside, place));
        let index = index.unwrap_or_default();
        let types = nodes.get(index).map_or(Types::ALL, Node::allowed);
        let named = if also.is_empty() { Value::Bool(true) } else { also.remove(index) };
        also.extend((!rest.is_empty()).then(|| Value::from(rest)));
        // The name brings its own types, whatever is asked for here.
        let is_wider = !context.contains(types);
        also.extend(is_wider.then(|| Value::object([("type", context.to_value())])));
        let value = self.schema(&named, place, context);
        let applicators = Applicators { also, ..Applicators::default() };
        let value = self.held(value, applicators, place, types);
        union_of(std::iter::once(value).chain(is_nullable.then(|| Expr::text("None"))))
    }

    /// Rules as validators that run before a type: each by itself when all it does is hand the
    /// value back, and together as a function otherwise.
    pub(super) fn validators(
        &mut self,
        rules: Vec<Statement>,
        place: &Place,
        types: Types,
    ) -> Vec<Expr> {
        let is_whole = |arguments: &[Expr]| arguments == [Expr::text("data")];
        let alone: Option<Vec<Expr>> = rules
            .iter()
            .map(|rule| match rule {
                Statement::Expr(Expr::Call(validate, arguments)) if is_whole(arguments) => {
                    self.keeping.contains(validate).then(|| before((**validate).clone()))
                }
                _ => None,
            })
            .collect();
        alone.unwrap_or_else(|| {
            let rules = if types == Types::OBJECT { guarded(rules) } else { returning(rules) };
            vec![before(self.module.function(&place.name, rules))]
        })
    }

    /// What else applies in place of a schema, as the statements of a validator that reads `data`.
    pub(super) fn rules(
        &mut self,
        applicators: &Applicators,
        place: &Place,
        types: Types,
    ) -> Vec<Statement> {
        let data = || Expr::text("data");
        let mut rules = Vec::new();
        for (value, place) in self.second_types(applicators, place, types) {
            rules.push(self.hold(value, &place, data()));
        }
        if let Some(schema) = &applicators.not {
            if is_trivial(schema, types) {
                rules.push(self.hold(never(), &place.private("Not"), data()));
            } else if *schema != Value::Bool(false) {
                let place = place.private("Not");
                let value = self.schema(schema, &place, types);
                // What no value is refuses none.
                if value != never() {
                    let refused =
                        annotated(Expr::name("Any"), vec![Expr::call("Not", vec![accepts(value)])]);
                    rules.push(self.hold(refused, &place, data()));
                }
            }
        }
        if let Some((condition, then, otherwise)) = &applicators.condition {
            let held = |generator: &mut Self, schema: &Option<Value>, suffix: &str| {
                let schema = schema.as_ref().filter(|schema| !is_trivial(schema, types))?;
                let place = place.private(suffix);
                let value = generator.schema(schema, &place, types);
                Some(generator.hold(value, &place, data()))
            };
            let then = held(self, then, "Then");
            let otherwise = held(self, otherwise, "Else");
            if then.is_some() || otherwise.is_some() {
                let test = if is_trivial(condition, types) {
                    Expr::text("True")
                } else {
                    let place = place.private("If");
                    let value = self.schema(condition, &place, types);
                    let test = self.module.constant("is_", &place.name, accepts(value));
                    Expr::Call(Box::new(test), vec![data()])
                };
                rules.push(match (then, otherwise) {
                    (None, otherwise) => Statement::If {
                        test: Expr::Join(vec![Expr::text("not "), test]),
                        then: otherwise.into_iter().collect(),
                        otherwise: Vec::new(),
                    },
                    (then, otherwise) => Statement::If {
                        test,
                        then: then.into_iter().collect(),
                        otherwise: otherwise.into_iter().collect(),
                    },
                });
            }
        }
        rules
    }

    /// The types a value has to be of as well: the members of `allOf` that stand alone, and the
    /// unions that only check.
    fn second_types(
        &mut self,
        applicators: &Applicators,
        place: &Place,
        types: Types,
    ) -> Vec<(Expr, Place)> {
        let mut found = Vec::new();
        for schema in applicators.also.iter().filter(|schema| !is_trivial(schema, types)) {
            let place = place.private("Also");
            found.push((self.schema(schema, &place, types), place));
        }
        for (branches, suffix, is_exclusive) in
            [(&applicators.any_of, "AnyOf", false), (&applicators.one_of, "OneOf", true)]
        {
            let Some(branches) = branches else { continue };
            let branches = numbered(branches);
            if !says_only_types(&branches, types, is_exclusive) {
                let place = place.private(suffix);
                found.push((self.union(&branches, &place, types, is_exclusive, None), place));
            }
        }
        found
    }

    /// The statement that holds a subject to a type, with the errors of the type.
    pub(super) fn hold(&mut self, value: Expr, place: &Place, subject: Expr) -> Statement {
        let validate = match value {
            Expr::Name(name) if self.classes.contains(name.as_ref()) => {
                Expr::name(name).attribute("model_validate")
            }
            value => {
                let keeps_value = self.is_plain(&value)
                    && !reads_as_float(&value)
                    && !self.is_circular_in(&value, place);
                let adapter = Expr::call("TypeAdapter", vec![value]);
                let adapter = self.module.constant("", &place.name, adapter);
                let validate = adapter.attribute("validate_python");
                if keeps_value {
                    self.keeping.push(validate.clone());
                }
                validate
            }
        };
        Statement::Expr(Expr::Call(Box::new(validate), vec![subject]))
    }
}

fn before(validate: Expr) -> Expr {
    Expr::call("BeforeValidator", vec![validate])
}

/// Whether a type may hand an integer back as a float, by a name of its own or of another type.
fn reads_as_float(value: &Expr) -> bool {
    const KEPT: [&str; 14] = [
        "Annotated",
        "Any",
        "EmailStr",
        "Field",
        "Literal",
        "Not",
        "Predicate",
        "StrictBool",
        "StrictInt",
        "TypeAdapter",
        "dict",
        "list",
        "re",
        "str",
    ];
    let mut names = Vec::new();
    value.names(true, &mut names);
    names.iter().any(|(name, _)| !KEPT.contains(name) && !name.starts_with('_'))
}

/// Whether a union only names types, every one of which a value already has to be of.
fn says_only_types(branches: &[(Value, String)], types: Types, is_exclusive: bool) -> bool {
    if !is_exclusive && branches.iter().any(|(schema, _)| is_trivial(schema, types)) {
        return true;
    }
    let mut named = Types::NONE;
    for (schema, _) in branches {
        let Some(schema) = schema.as_object() else { return false };
        let other = Types::of(schema);
        let is_type = schema.contains_key("type")
            && schema.keys().all(|keyword| keyword.as_ref() == "type" || !is_constraint(keyword));
        if !is_type || (is_exclusive && !named.and(other).is_empty()) {
            return false;
        }
        named = named.or(other);
    }
    named.contains(types)
}

/// The body of a check of an object: its rules, for an input that is one. Any other is the type's
/// to refuse.
pub(super) fn guarded(rules: Vec<Statement>) -> Vec<Statement> {
    let guard = Statement::If {
        test: Expr::text("not isinstance(data, dict)"),
        then: vec![Statement::Return(Expr::text("data"))],
        otherwise: Vec::new(),
    };
    std::iter::once(guard).chain(returning(rules)).collect()
}

fn returning(mut rules: Vec<Statement>) -> Vec<Statement> {
    rules.push(Statement::Return(Expr::text("data")));
    rules
}

/// A schema that has a keyword or two of another, for a check of those alone.
pub(super) fn only(schema: &Object, keywords: &[&str]) -> Object {
    schema
        .iter()
        .filter(|(keyword, _)| keywords.contains(&keyword.as_ref()))
        .map(|(keyword, value)| (Rc::clone(keyword), value.clone()))
        .collect()
}
