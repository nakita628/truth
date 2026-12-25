//! Every type but a model: strings, numbers, arrays, listed values, and the union of several.

use std::borrow::Cow;
use std::rc::Rc;

use super::check::{Applicators, accepts, only};
use super::node::Node;
use super::{Generator, Place, annotated, never, predicate, union_of};
use crate::json::{Object, Value};
use crate::pattern;
use crate::python::{Expr, Statement};
use crate::schema::{ABOUT_OBJECTS, Types, array, bounds, count, float, integer, is_same, text};

impl Generator {
    /// The type of a gathered schema. `schema` is the schema as it is written, for its notes.
    pub(super) fn emit(
        &mut self,
        mut node: Node,
        schema: &Object,
        place: &Place,
        context: Types,
    ) -> Expr {
        let is_nullable = node.is_nullable && context.contains(Types::NULL);
        let types = node.value_types().and(context);
        let value = if node.own.is_empty() && node.also.is_empty() && node.bases.len() < 2 {
            match node.bases.pop() {
                Some(base) => self.reference(&base),
                None => self.anything(types),
            }
        } else if types.is_empty() {
            never()
        } else if node.own.contains_key("const") || node.own.contains_key("enum") {
            self.values(node, place, types)
        } else if let Some(keyword) = self.distributed(&node) {
            self.distribute(node, keyword, place, types)
        } else {
            let applicators = Applicators::take(&mut node);
            // Which items a second schema has looked at is only known with the value, so what is
            // left of them is not checked.
            if !applicators.schemas().is_empty() || node.own.contains_key("contains") {
                node.own.shift_remove("unevaluatedItems");
            }
            if types == Types::OBJECT {
                let place = if is_nullable { &place.member() } else { place };
                self.object(node, &applicators, schema, place)
            } else {
                let value = self.typed(&node.own, schema, place, types);
                self.held(value, applicators, place, types)
            }
        };
        union_of(std::iter::once(value).chain(is_nullable.then(|| Expr::text("None"))))
    }

    /// The type of any value of the types.
    pub(super) fn anything(&mut self, types: Types) -> Expr {
        if types == Types::ALL {
            return Expr::name("Any");
        }
        let empty = Object::default();
        self.typed(&empty, &empty, &Place::default(), types)
    }

    /// The union of a type for each JSON type, each held to the keywords that are about it.
    fn typed(&mut self, own: &Object, schema: &Object, place: &Place, types: Types) -> Expr {
        const ABOUT: [(Types, &[&str]); 4] = [
            (Types::STRING, &["contentEncoding", "format", "maxLength", "minLength", "pattern"]),
            (
                Types::NUMBER,
                &[
                    "exclusiveMaximum",
                    "exclusiveMinimum",
                    "format",
                    "maximum",
                    "minimum",
                    "multipleOf",
                ],
            ),
            (
                Types::ARRAY,
                &[
                    "additionalItems",
                    "contains",
                    "items",
                    "maxContains",
                    "maxItems",
                    "minContains",
                    "minItems",
                    "prefixItems",
                    "unevaluatedItems",
                    "uniqueItems",
                ],
            ),
            (Types::OBJECT, &ABOUT_OBJECTS),
        ];
        let is_untyped = types == Types::ALL;
        if is_untyped && ABOUT.iter().all(|(_, keywords)| only(own, keywords).is_empty()) {
            return Expr::name("Any");
        }
        let mut members = Vec::new();
        for (kind, keywords) in ABOUT {
            let own = only(own, keywords);
            if kind == Types::STRING && types.contains(kind) {
                members.push(self.string(&own, place));
            } else if kind == Types::NUMBER {
                // `StrictFloat` takes an integer and makes it a float. A schema that does not ask
                // for a number leaves an integer one.
                if types.contains(Types::NUMBER) && !is_untyped {
                    members.push(number(&own));
                } else if types.contains(Types::NUMBER) {
                    members.extend([whole_number(&own), number(&own)]);
                } else if types.contains(Types::INTEGER) {
                    members.push(whole_number(&own));
                }
            } else if kind == Types::ARRAY && types.contains(kind) {
                members.push(self.array(&own, place));
            } else if kind == Types::OBJECT && types.contains(kind) {
                let node = Node { own, ..Node::default() };
                members.push(self.object(node, &Applicators::default(), schema, &place.member()));
            }
        }
        if types.contains(Types::BOOLEAN) {
            members.push(Expr::name("StrictBool"));
        }
        if types.contains(Types::NULL) {
            members.push(Expr::text("None"));
        }
        union_of(members)
    }

    fn string(&mut self, own: &Object, place: &Place) -> Expr {
        let kind = match (text(own, "format"), text(own, "contentEncoding")) {
            (_, Some("base64")) | (Some("byte"), _) => Expr::name("Base64Bytes"),
            (Some("binary"), _) => Expr::name("bytes"),
            (Some("date"), _) => Expr::name("dt").attribute("date"),
            (Some("date-time"), _) => Expr::name("AwareDatetime"),
            (Some("duration"), _) => Expr::name("dt").attribute("timedelta"),
            (Some("email" | "idn-email"), _) => Expr::name("EmailStr"),
            (Some("ipv4"), _) => Expr::name("IPv4Address"),
            (Some("ipv6"), _) => Expr::name("IPv6Address"),
            (Some("iri" | "uri" | "url"), _) => Expr::name("AnyUrl"),
            (Some("time"), _) => Expr::name("dt").attribute("time"),
            (Some("uuid"), _) => Expr::name("UUID"),
            _ => Expr::name("str"),
        };
        let mut limits = Vec::new();
        if let Some(least) = count(own, "minLength").filter(|least| *least > 0) {
            limits.push(Expr::keyword("min_length", Expr::text(least.to_string())));
        }
        if let Some(most) = count(own, "maxLength") {
            limits.push(Expr::keyword("max_length", Expr::text(most.to_string())));
        }
        if let Some(pattern) = text(own, "pattern") {
            limits.push(Expr::keyword("pattern", pattern::constraint(pattern)));
        }
        if limits.is_empty() {
            return kind;
        }
        // An address is still a text once it is read. What else a text is read as has no length,
        // so its limits are held to the text, which a value that is no longer one does not have.
        if ["EmailStr", "str"].iter().any(|text| kind == Expr::name(*text)) {
            return annotated(kind, vec![Expr::call("Field", limits)]);
        }
        let text = annotated(Expr::name("str"), vec![Expr::call("Field", limits)]);
        let held = self.hold(text, &place.private("Text"), Expr::text("data"));
        let rule = Statement::If {
            test: Expr::text("isinstance(data, str)"),
            then: vec![held],
            otherwise: Vec::new(),
        };
        let validators = self.validators(vec![rule], place, Types::STRING);
        annotated(kind, validators)
    }

    /// A `list`, or a `tuple` for each length a prefix that ends the array can have. What the type
    /// does not say of its items is tested beside it.
    fn array(&mut self, own: &Object, place: &Place) -> Expr {
        let (prefix, rest) = match own.get("items") {
            // Before Draft 2020-12, `items` was the prefix and `additionalItems` the rest.
            Some(Value::Array(prefix)) => (prefix.as_ref(), own.get("additionalItems")),
            items => (array(own, "prefixItems"), items),
        };
        let rest = rest.or_else(|| own.get("unevaluatedItems"));
        let least = count(own, "minItems").unwrap_or(0);
        let mut most = count(own, "maxItems");
        let length = u64::try_from(prefix.len()).unwrap_or(u64::MAX);
        if rest == Some(&Value::Bool(false)) {
            most = Some(most.map_or(length, |most| most.min(length)));
        }
        let is_whole = length > 0 && most.is_some_and(|most| most <= length);
        let is_hashable = prefix.iter().chain(rest.filter(|_| !is_whole)).all(is_scalar)
            && (is_whole || rest.is_some());

        let mut tests = Vec::new();
        let value = if prefix.is_empty() {
            let item = rest.filter(|rest| **rest != Value::Bool(false));
            let item = item.map_or_else(
                || Expr::name("Any"),
                |item| self.described(item, &place.nested(item, "Item"), Types::ALL),
            );
            Expr::subscript("list", vec![item])
        } else {
            let members: Vec<Expr> = (1_usize..)
                .zip(prefix)
                .map(|(number, item)| {
                    let place = place.nested(item, &format!("Item{number}"));
                    self.described(item, &place, Types::ALL)
                })
                .collect();
            // An array that goes on after the prefix has the whole of it by then.
            let shortest = if is_whole { least } else { least.min(length) };
            let lengths = shortest..=most.unwrap_or(length).min(length);
            let tuples = union_of(lengths.map(|length| {
                let length = usize::try_from(length).unwrap_or(usize::MAX);
                let members: Vec<Expr> = members.iter().take(length).cloned().collect();
                let is_empty = members.is_empty();
                Expr::subscript("tuple", if is_empty { vec![Expr::text("()")] } else { members })
            }));
            if is_whole {
                tuples
            } else {
                let rest =
                    rest.map(|item| self.described(item, &place.nested(item, "Rest"), Types::ALL));
                tests.push(self.places(tuples, rest.as_ref(), length, place));
                Expr::subscript(
                    "list",
                    vec![union_of(
                        members.into_iter().chain([rest.unwrap_or_else(|| Expr::name("Any"))]),
                    )],
                )
            }
        };
        tests.extend(self.contained(own, place));

        // The lengths of tuples are in the tuples.
        let limits = [("min_length", Some(least).filter(|least| *least > 0)), ("max_length", most)];
        let limits: Vec<Expr> = limits
            .into_iter()
            .filter(|_| !is_whole)
            .filter_map(|(name, limit)| Some(Expr::keyword(name, Expr::text(limit?.to_string()))))
            .collect();
        let limits = (!limits.is_empty()).then(|| Expr::call("Field", limits));
        let is_plain = self.is_plain(&value);
        if own.get("uniqueItems") == Some(&Value::Bool(true)) {
            // Two items are compared as they came: two texts can be the same moment.
            tests.push(vec![Expr::text(if is_hashable && is_plain {
                "len(set(v)) == len(v)"
            } else {
                "all(x not in v[:i] for i, x in enumerate(v))"
            })]);
        }
        let tests = tests.into_iter().map(|mut test| {
            // Before the type has looked, the input can be anything.
            if !is_plain {
                test.splice(0..0, [Expr::text("not isinstance(v, list)"), Expr::Operator("or")]);
            }
            predicate(Expr::lambda(test))
        });
        let tests = tests.collect();
        self.checked(annotated(value, limits.into_iter().collect()), tests, place)
    }

    /// The test that the first items of an array are those of a prefix, and the others the rest.
    fn places(
        &mut self,
        prefix: Expr,
        rest: Option<&Expr>,
        length: u64,
        place: &Place,
    ) -> Vec<Expr> {
        let mut part = |suffix: &str, value: Expr, slice: String| {
            let name = format!("{}{suffix}", place.name);
            let test = self.module.constant("is_", &name, accepts(value));
            Expr::Call(Box::new(test), vec![Expr::text(slice)])
        };
        let mut test = vec![part("Head", prefix, format!("v[:{length}]"))];
        if let Some(rest) = rest.filter(|rest| **rest != Expr::name("Any")) {
            let rest = Expr::subscript("list", vec![rest.clone()]);
            test.extend([Expr::Operator("and"), part("Rest", rest, format!("v[{length}:]"))]);
        }
        test
    }

    /// The test that an array has as many items of a schema as `contains` asks for.
    fn contained(&mut self, own: &Object, place: &Place) -> Option<Vec<Expr>> {
        let schema = own.get("contains")?;
        let least = count(own, "minContains").unwrap_or(1);
        let most = count(own, "maxContains");
        let place = place.private("Contains");
        let item = self.schema(schema, &place, Types::ALL);
        let test = self.module.constant("is_", &place.name, accepts(item));
        let found = Expr::call("map", vec![test, Expr::text("v")]);
        if (least, most) == (1, None) {
            return Some(vec![Expr::call("any", vec![found])]);
        }
        let number = |count: u64| Expr::text(count.to_string());
        let counted = Expr::call("sum", vec![found]);
        let test = match (least, most) {
            (0, None) => return None,
            (least, None) => vec![counted, Expr::Operator(">="), number(least)],
            (0, Some(most)) => vec![counted, Expr::Operator("<="), number(most)],
            (least, Some(most)) => {
                let is_at_most = [Expr::Operator("<="), number(most)];
                [vec![number(least), Expr::Operator("<="), counted], is_at_most.into()].concat()
            }
        };
        Some(vec![Expr::Join(test)])
    }

    /// `enum` and `const`: a `Literal`, and an equality for the values Python has no literal
    /// type for.
    fn values(&mut self, mut node: Node, place: &Place, types: Types) -> Expr {
        let mut values: Vec<Value> = Vec::new();
        for value in self.listed(&mut node).unwrap_or_default() {
            if types.contains(Types::of_value(&value))
                && !values.iter().any(|other| is_same(other, &value))
            {
                values.push(value);
            }
        }
        let mut literals = Vec::new();
        let mut others: [(Expr, Vec<Expr>); 3] = [
            (Expr::name("StrictFloat"), Vec::new()),
            (Expr::subscript("list", vec![Expr::name("Any")]), Vec::new()),
            (Expr::subscript("dict", vec![Expr::name("str"), Expr::name("Any")]), Vec::new()),
        ];
        let mut has_none = false;
        for value in &values {
            let [fractions, arrays, objects] = &mut others;
            match (value, integer(value)) {
                (Value::Null, _) => has_none = true,
                (Value::Number(_), Some(digits)) => literals.push(Expr::text(digits.into_owned())),
                (Value::Number(_), None) => fractions.1.push(Expr::literal(value)),
                (Value::Array(_), _) => arrays.1.push(Expr::literal(value)),
                (Value::Object(_), _) => objects.1.push(Expr::literal(value)),
                _ => literals.push(Expr::literal(value)),
            }
        }
        let literal = (!literals.is_empty()).then(|| Expr::subscript("Literal", literals));
        let equal = others.into_iter().filter(|(_, values)| !values.is_empty()).map(
            |(kind, mut values)| {
                let (sign, value) = if values.len() == 1 {
                    ("==", values.swap_remove(0))
                } else {
                    ("in", Expr::Tuple(values))
                };
                let body = vec![Expr::text("v"), Expr::Operator(sign), value];
                annotated(kind, vec![predicate(Expr::lambda(body))])
            },
        );
        let value =
            union_of(literal.into_iter().chain(equal).chain(has_none.then(|| Expr::text("None"))));
        let applicators = Applicators::take(&mut node);
        self.held(value, applicators, place, types)
    }
}

/// Whether the values of a schema are ones a Python `set` holds: text, a number, a date.
fn is_scalar(schema: &Value) -> bool {
    schema.as_object().is_some_and(|schema| {
        let types = Types::of(schema);
        !types.is_empty()
            && types.and(Types::ARRAY.or(Types::OBJECT)).is_empty()
            && !schema.contains_key("$ref")
    })
}

fn number(own: &Object) -> Expr {
    let mut limits: Vec<Expr> = bounds(own, false)
        .into_iter()
        .map(|(name, limit)| Expr::keyword(name, Expr::literal(&Value::Number(limit))))
        .collect();
    if let Some(step) =
        own.get("multipleOf").filter(|step| float(step).is_some_and(|step| step > 0.0))
    {
        limits.push(Expr::keyword("multiple_of", Expr::literal(step)));
    }
    limited("StrictFloat", limits)
}

fn whole_number(own: &Object) -> Expr {
    let mut limits = Vec::new();
    for (name, limit) in bounds(own, true) {
        let limit = Value::Number(limit);
        // An integer is held to an integer: `minimum: 0.5` is `ge=1`, and `gt=0.5` is `gt=0`.
        let text = integer(&limit).or_else(|| {
            let limit = float(&limit)?;
            let limit = if matches!(name, "ge" | "lt") { limit.ceil() } else { limit.floor() };
            limit.is_finite().then(|| Cow::Owned(format!("{limit:.0}")))
        });
        if let Some(text) = text {
            limits.push(Expr::keyword(name, Expr::text(text.into_owned())));
        }
    }
    let step = own.get("multipleOf");
    if let Some(step) = step
        .and_then(integer)
        .filter(|step| !["0", "1"].contains(&step.as_ref()) && !step.starts_with('-'))
    {
        limits.push(Expr::keyword("multiple_of", Expr::text(step.into_owned())));
    }
    let value = limited("StrictInt", limits);
    // A step that is no integer: every integer is a multiple of 0.5, and of 1.5 some are.
    match step.filter(|step| integer(step).is_none()).and_then(float) {
        Some(step) if step > 0.0 && (1.0 / step).fract() != 0.0 => {
            let step = Value::Number(Rc::from(step.to_string()));
            let steps = Expr::keyword("multiple_of", Expr::literal(&step));
            annotated(value, vec![predicate(accepts(limited("StrictFloat", vec![steps])))])
        }
        _ => value,
    }
}

fn limited(kind: &'static str, limits: Vec<Expr>) -> Expr {
    if limits.is_empty() {
        Expr::name(kind)
    } else {
        annotated(Expr::name(kind), vec![Expr::call("Field", limits)])
    }
}
