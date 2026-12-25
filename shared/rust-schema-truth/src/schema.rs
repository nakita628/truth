//! What a schema says, read keyword by keyword.

use std::borrow::Cow;
use std::cmp::Ordering;
use std::rc::Rc;

use crate::json::{Object, Value};

/// A set of JSON types. An integer is a number as well, so `number` is two members here.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Types(u8);

impl Types {
    pub const NONE: Self = Self(0);
    pub const NULL: Self = Self(1);
    pub const BOOLEAN: Self = Self(1 << 1);
    pub const INTEGER: Self = Self(1 << 2);
    const FRACTION: Self = Self(1 << 3);
    pub const NUMBER: Self = Self(Self::INTEGER.0 | Self::FRACTION.0);
    pub const STRING: Self = Self(1 << 4);
    pub const ARRAY: Self = Self(1 << 5);
    pub const OBJECT: Self = Self(1 << 6);
    pub const ALL: Self = Self((1 << 7) - 1);

    const NAMED: [(&'static str, Self); 7] = [
        ("string", Self::STRING),
        ("integer", Self::INTEGER),
        ("number", Self::NUMBER),
        ("boolean", Self::BOOLEAN),
        ("array", Self::ARRAY),
        ("object", Self::OBJECT),
        ("null", Self::NULL),
    ];

    /// The types a schema's own keywords allow, `null` among them when it is nullable.
    pub fn of(schema: &Object) -> Self {
        let types = Self::by_keywords(schema);
        let is_nullable = schema.get("nullable") == Some(&Value::Bool(true));
        if is_nullable { types.or(Self::NULL) } else { types }
    }

    /// A schema without `type` allows every type, except that `properties` is written of an
    /// object: it is read as one, as the other targets do, unless a branch beside it names another
    /// type.
    fn by_keywords(schema: &Object) -> Self {
        match schema.get("type") {
            Some(names) => Self::named(names),
            None if schema.contains_key("properties")
                && !["anyOf", "oneOf"].iter().any(|keyword| {
                    let branches = array(schema, keyword).iter().filter_map(Value::as_object);
                    let mut types = branches.map(Self::by_keywords);
                    types.any(|types| types != Self::ALL && types != Self::OBJECT)
                }) =>
            {
                Self::OBJECT
            }
            None => Self::ALL,
        }
    }

    /// The types `type` names: one, or a list of them. A name that is none of JSON's allows all.
    pub fn named(names: &Value) -> Self {
        match names {
            Value::Array(names) => names.iter().map(Self::named).fold(Self::NONE, Self::or),
            name => Self::NAMED
                .iter()
                .find(|(known, _)| name.as_str() == Some(known))
                .map_or(Self::ALL, |(_, types)| *types),
        }
    }

    pub fn of_value(value: &Value) -> Self {
        match value {
            Value::Null => Self::NULL,
            Value::Bool(_) => Self::BOOLEAN,
            Value::Number(_) if integer(value).is_some() => Self::INTEGER,
            Value::Number(_) => Self::FRACTION,
            Value::String(_) => Self::STRING,
            Value::Array(_) => Self::ARRAY,
            Value::Object(_) => Self::OBJECT,
        }
    }

    /// The set as `type` writes it.
    pub fn to_value(self) -> Value {
        let names = Self::NAMED
            .iter()
            .filter(|(name, types)| {
                self.contains(*types) && !(*name == "integer" && self.contains(Self::NUMBER))
            })
            .map(|(name, _)| Value::from(*name));
        Value::from(names.collect::<Vec<_>>())
    }

    pub const fn and(self, other: Self) -> Self {
        Self(self.0 & other.0)
    }

    pub const fn or(self, other: Self) -> Self {
        Self(self.0 | other.0)
    }

    pub const fn contains(self, other: Self) -> bool {
        self.0 & other.0 == other.0
    }

    pub const fn is_empty(self) -> bool {
        self.0 == 0
    }
}

/// The keywords that say nothing of a value that is no object.
pub const ABOUT_OBJECTS: [&str; 11] = [
    "additionalProperties",
    "dependencies",
    "dependentRequired",
    "dependentSchemas",
    "maxProperties",
    "minProperties",
    "patternProperties",
    "properties",
    "propertyNames",
    "required",
    "unevaluatedProperties",
];

/// Whether a keyword holds a value to something. Any other is a note on it, or names a part of the
/// document, and leaves what the schema accepts as it is.
pub fn is_constraint(keyword: &str) -> bool {
    matches!(
        keyword,
        "$ref"
            | "additionalItems"
            | "additionalProperties"
            | "allOf"
            | "anyOf"
            | "const"
            | "contains"
            | "contentEncoding"
            | "dependencies"
            | "dependentRequired"
            | "dependentSchemas"
            | "discriminator"
            | "else"
            | "enum"
            | "exclusiveMaximum"
            | "exclusiveMinimum"
            | "format"
            | "if"
            | "items"
            | "maxContains"
            | "maxItems"
            | "maxLength"
            | "maxProperties"
            | "maximum"
            | "minContains"
            | "minItems"
            | "minLength"
            | "minProperties"
            | "minimum"
            | "multipleOf"
            | "not"
            | "nullable"
            | "oneOf"
            | "pattern"
            | "patternProperties"
            | "prefixItems"
            | "properties"
            | "propertyNames"
            | "required"
            | "then"
            | "type"
            | "unevaluatedItems"
            | "unevaluatedProperties"
            | "uniqueItems"
    )
}

/// The keywords of a schema that hold a value to something.
pub fn constraints(schema: &Object) -> Object {
    schema
        .iter()
        .filter(|(keyword, _)| is_constraint(keyword))
        .map(|(keyword, value)| (Rc::clone(keyword), value.clone()))
        .collect()
}

/// Whether a schema accepts every value: `true`, `{}`, or notes alone.
pub fn accepts_everything(schema: &Value) -> bool {
    match schema {
        Value::Object(schema) => !schema.keys().any(|keyword| is_constraint(keyword)),
        schema => schema == &Value::Bool(true),
    }
}

pub fn object<'a>(schema: &'a Object, keyword: &str) -> Option<&'a Object> {
    schema.get(keyword).and_then(Value::as_object)
}

pub fn array<'a>(schema: &'a Object, keyword: &str) -> &'a [Value] {
    schema.get(keyword).and_then(Value::as_array).unwrap_or_default()
}

pub fn text<'a>(schema: &'a Object, keyword: &str) -> Option<&'a str> {
    schema.get(keyword).and_then(Value::as_str)
}

/// The names `required` lists.
pub fn required(schema: &Object) -> impl Iterator<Item = &str> {
    array(schema, "required").iter().filter_map(Value::as_str)
}

/// A keyword that counts (`minLength`, `maxItems`): `2.0` is `2`.
pub fn count(schema: &Object, keyword: &str) -> Option<u64> {
    integer(schema.get(keyword)?)?.parse().ok()
}

/// A JSON number that is an integer, as its digits: `5`, `5.0` and `5e0` are all `5`.
pub fn integer(value: &Value) -> Option<Cow<'_, str>> {
    let Value::Number(text) = value else { return None };
    let digits = text.strip_prefix('-').unwrap_or(text);
    if digits.bytes().all(|byte| byte.is_ascii_digit()) {
        return Some(Cow::Borrowed(text));
    }
    let number: f64 = text.parse().ok()?;
    // Past 2^53 a float no longer tells one integer from the next, so its digits say nothing.
    (number.fract() == 0.0 && number.abs() < 9_007_199_254_740_992.0)
        .then(|| Cow::Owned(format!("{number:.0}")))
}

/// A text or an integer, written so that two of them are the same value when they are the same.
pub fn tag(value: &Value) -> Option<String> {
    let digits = integer(value).map(Cow::into_owned);
    digits.or_else(|| value.as_str().map(|text| format!("\"{text}")))
}

pub fn float(value: &Value) -> Option<f64> {
    let Value::Number(text) = value else { return None };
    text.parse().ok()
}

/// Which of two JSON numbers is larger, by their digits: a float does not tell two integers past
/// 2^53 apart.
pub fn compare(left: &str, right: &str) -> Ordering {
    let [left, right] = [left, right].map(|text| {
        let (text, sign) = text.strip_prefix('-').map_or((text, 1), |text| (text, -1));
        let (digits, exponent) = text.split_once(['e', 'E']).unwrap_or((text, "0"));
        let (whole, fraction) = digits.split_once('.').unwrap_or((digits, ""));
        let digits = [whole, fraction].concat();
        let furthest = if exponent.starts_with('-') { i32::MIN } else { i32::MAX };
        let zeros = digits.bytes().take_while(|digit| *digit == b'0').count();
        let [whole, zeros] =
            [whole.len(), zeros].map(|count| i64::try_from(count).unwrap_or(i64::MAX));
        // The power of ten of the first digit that is no zero, counted from the first one written.
        let power = i64::from(exponent.parse().unwrap_or(furthest))
            .saturating_add(whole)
            .saturating_sub(zeros);
        let digits = digits.trim_matches('0').to_owned();
        (if digits.is_empty() { 0 } else { sign }, power, digits)
    });
    let by_size = (left.1, &left.2).cmp(&(right.1, &right.2));
    left.0.cmp(&right.0).then(match left.0 {
        1 => by_size,
        -1 => by_size.reverse(),
        _ => Ordering::Equal,
    })
}

/// The bounds of a number by the names Python has for them, those of the format of an integer
/// among them. Draft 4 and OpenAPI 3.0 write `exclusiveMinimum` as a boolean beside `minimum`.
pub fn bounds(schema: &Object, is_integer: bool) -> Vec<(&'static str, Rc<str>)> {
    let mut found = Vec::new();
    let range = text(schema, "format").filter(|_| is_integer).and_then(range);
    for (limit, strict, inclusive, exclusive, end) in [
        ("minimum", "exclusiveMinimum", "ge", "gt", range.map(|range| range.0)),
        ("maximum", "exclusiveMaximum", "le", "lt", range.map(|range| range.1)),
    ] {
        let is_strict = schema.get(strict) == Some(&Value::Bool(true));
        let name = if is_strict { exclusive } else { inclusive };
        let own = [(name, schema.get(limit)), (exclusive, schema.get(strict))];
        let mut own: Vec<(&'static str, Rc<str>)> = own
            .into_iter()
            .filter_map(|(name, limit)| match limit {
                Some(Value::Number(limit)) => Some((name, Rc::clone(limit))),
                _ => None,
            })
            .collect();
        // The range of the format is only said where the schema has no tighter bound.
        if let Some(end) =
            end.filter(|end| own.iter().all(|(name, own)| !is_beyond(own, name, end)))
        {
            own = vec![(inclusive, Rc::from(end))];
        }
        found.append(&mut own);
    }
    found
}

/// Whether a number is on the side of a bound that the bound allows.
fn is_beyond(number: &str, name: &str, bound: &str) -> bool {
    let order = compare(number, bound);
    match name {
        "ge" => order.is_ge(),
        "gt" => order.is_gt(),
        "le" => order.is_le(),
        _ => order.is_lt(),
    }
}

/// Whether a value is within the limits a schema sets on its length or its size.
pub fn is_within(value: &Value, schema: &Object) -> bool {
    match value {
        Value::String(text) => {
            let length = u64::try_from(text.chars().count()).unwrap_or(u64::MAX);
            count(schema, "minLength").is_none_or(|least| length >= least)
                && count(schema, "maxLength").is_none_or(|most| length <= most)
        }
        Value::Number(number) => {
            let is_integer = !Types::of(schema).contains(Types::NUMBER);
            bounds(schema, is_integer).iter().all(|(name, bound)| is_beyond(number, name, bound))
        }
        _ => true,
    }
}

/// The range of an integer format, as the digits of its ends.
fn range(format: &str) -> Option<(&'static str, &'static str)> {
    match format {
        "int32" => Some(("-2147483648", "2147483647")),
        "int64" => Some(("-9223372036854775808", "9223372036854775807")),
        "uint32" => Some(("0", "4294967295")),
        "uint64" => Some(("0", "18446744073709551615")),
        _ => None,
    }
}

/// Whether two JSON values are the same: `1` and `1.0` are, `1` and `true` are not, and an
/// object's keys have no order.
pub fn is_same(left: &Value, right: &Value) -> bool {
    match (left, right) {
        (Value::Number(left), Value::Number(right)) => compare(left, right).is_eq(),
        (Value::Array(left), Value::Array(right)) => {
            left.len() == right.len()
                && left.iter().zip(right.iter()).all(|(left, right)| is_same(left, right))
        }
        (Value::Object(left), Value::Object(right)) => {
            left.len() == right.len()
                && left
                    .iter()
                    .all(|(key, left)| right.get(key).is_some_and(|right| is_same(left, right)))
        }
        _ => left == right,
    }
}

#[cfg(test)]
mod tests {
    use serde_json::{Value as Json, json};

    use super::*;

    fn schema(schema: &Json) -> Object {
        Value::from(schema).as_object().cloned().unwrap()
    }

    #[test]
    fn compares_numbers_by_their_digits() {
        // Smallest first.
        let numbers = [
            "-1e400",
            "-9223372036854775809",
            "-9223372036854775808",
            "-10",
            "-9.5",
            "-0.25",
            "0",
            "1e-400",
            "0.1",
            "0.11",
            "1",
            "9007199254740992",
            "9007199254740993",
            "1.8446744073709551615e19",
            "18446744073709551616",
            "1e400",
        ];
        for (left, right) in numbers.iter().zip(numbers.iter().skip(1)) {
            assert_eq!(compare(left, right), Ordering::Less, "{left} {right}");
            assert_eq!(compare(right, left), Ordering::Greater, "{left} {right}");
        }
        for (left, right) in [("1", "1.0"), ("100", "1e2"), ("-0", "0.00"), ("0.5", "5E-1")] {
            assert_eq!(compare(left, right), Ordering::Equal, "{left} {right}");
        }
    }

    #[test]
    fn reads_the_bounds_of_a_number() {
        for (text, is_integer, expected) in [
            (json!({ "minimum": 1, "maximum": 9 }), true, vec![("ge", "1"), ("le", "9")]),
            (
                json!({ "exclusiveMinimum": 1, "exclusiveMaximum": 9 }),
                false,
                vec![("gt", "1"), ("lt", "9")],
            ),
            // Draft 4.
            (json!({ "minimum": 1, "exclusiveMinimum": true }), true, vec![("gt", "1")]),
            // The format has a range of its own, and the tighter bound is the one that counts.
            (
                json!({ "format": "uint32", "minimum": -1, "maximum": 9 }),
                true,
                vec![("ge", "0"), ("le", "9")],
            ),
            (json!({ "format": "uint32" }), false, vec![]),
        ] {
            let found = bounds(&schema(&text), is_integer);
            let found: Vec<(&str, &str)> =
                found.iter().map(|(name, bound)| (*name, bound.as_ref())).collect();
            assert_eq!(found, expected, "{text}");
        }
    }

    #[test]
    fn reads_an_integer_however_it_is_written() {
        for (value, expected) in [
            (json!(5), Some("5")),
            (json!(5.0), Some("5")),
            (json!(-5e2), Some("-500")),
            (json!(9_223_372_036_854_775_807_u64), Some("9223372036854775807")),
            (json!(0.5), None),
            (json!("5"), None),
        ] {
            assert_eq!(integer(&Value::from(&value)).as_deref(), expected, "{value}");
        }
    }

    #[test]
    fn knows_the_types_of_a_schema() {
        for (text, expected) in [
            (json!({}), Types::ALL),
            (json!({ "type": "integer" }), Types::INTEGER),
            (json!({ "type": ["string", "null"] }), Types::STRING.or(Types::NULL)),
            (json!({ "type": "string", "nullable": true }), Types::STRING.or(Types::NULL)),
            (json!({ "properties": {} }), Types::OBJECT),
        ] {
            assert_eq!(Types::of(&schema(&text)), expected, "{text}");
        }
    }
}
