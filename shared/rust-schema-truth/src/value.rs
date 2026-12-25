//! A value the document itself holds, `default` or one of an `enum`, held to a schema.

use std::rc::Rc;

use crate::json::{Object, Value};
use crate::schema::{
    Types, array, integer, is_constraint, is_same, is_within, object, required, text,
};

/// Whether a listed value is one of a schema as well, or `None` where only Pydantic can tell: by a
/// pattern, or by what an array or an object holds. A format does not refuse what is listed.
pub fn admits(definitions: &Object, schema: &Value, value: &Value) -> Option<bool> {
    match schema {
        Value::Object(schema) => admits_inside(definitions, schema, value, &[]),
        schema => Some(schema == &Value::Bool(true)),
    }
}

/// Whether `null` is known to be a value of a schema.
pub fn admits_null(definitions: &Object, schema: &Object) -> bool {
    admits_inside(definitions, schema, &Value::Null, &[]) == Some(true)
}

/// `inside` is the definitions being read already: one that refers to itself says nothing more.
fn admits_inside(
    definitions: &Object,
    schema: &Object,
    value: &Value,
    inside: &[&str],
) -> Option<bool> {
    if *value == Value::Null && schema.get("nullable") == Some(&Value::Bool(true)) {
        return Some(true);
    }
    let read_inside = |schema: &Value, inside: &[&str]| match schema {
        Value::Object(schema) => admits_inside(definitions, schema, value, inside),
        schema => Some(schema == &Value::Bool(true)),
    };
    let read = |schema: &Value| read_inside(schema, inside);
    let answers =
        schema.iter().filter(|(keyword, _)| is_constraint(keyword)).map(|(keyword, held)| {
            match (keyword.as_ref(), held) {
                ("$ref", Value::String(pointer)) if !inside.contains(&pointer.as_ref()) => {
                    let inside = [inside, &[pointer.as_ref()]].concat();
                    read_inside(definitions.get(pointer)?, &inside)
                }
                ("allOf", Value::Array(members)) => all(members.iter().map(read)),
                ("anyOf", Value::Array(branches)) => {
                    let refused = branches.iter().map(|branch| read(branch).map(|answer| !answer));
                    all(refused).map(|is_refused| !is_refused)
                }
                ("oneOf", Value::Array(branches)) => {
                    let answers: Option<Vec<bool>> = branches.iter().map(read).collect();
                    answers.map(|answers| answers.iter().filter(|answer| **answer).count() == 1)
                }
                ("not", schema) => read(schema).map(|answer| !answer),
                ("const", other) => Some(is_same(other, value)),
                ("enum", Value::Array(values)) => {
                    Some(values.iter().any(|other| is_same(other, value)))
                }
                ("type", _) => Some(Types::of(schema).contains(Types::of_value(value))),
                (
                    "exclusiveMaximum" | "exclusiveMinimum" | "format" | "maxLength" | "maximum"
                    | "minLength" | "minimum",
                    _,
                ) => Some(is_within(value, schema)),
                ("$ref" | "discriminator" | "nullable", _) => Some(true),
                ("if" | "then" | "else", _) => None,
                // The other keywords are about what `null` is not.
                _ if *value == Value::Null => Some(Types::of(schema).contains(Types::NULL)),
                _ => None,
            }
        });
    all(answers)
}

/// Whether every answer is yes. One no settles it, whatever is not known beside it.
fn all(answers: impl Iterator<Item = Option<bool>>) -> Option<bool> {
    let answers: Vec<Option<bool>> = answers.collect();
    if answers.contains(&Some(false)) {
        return Some(false);
    }
    answers.iter().all(Option::is_some).then_some(true)
}

/// The default as a value of the schema, or `None` when the schema has no such value.
///
/// JSON Schema gives `default` no guarantee of being valid (2020-12 validation, section 9.2), so
/// one that is no value of its schema is dropped. Text that spells a value of the schema's type is
/// read as that value, as a document written from a form or a query often has it.
pub fn conform(definitions: &Object, schema: &Value, value: &Value) -> Option<Value> {
    let value = Reader { definitions, spells: true }.read(schema, value, &[])?;
    // A part of the schema may read what another has read otherwise. The value is one of the
    // schema when every part takes it as it is.
    Reader { definitions, spells: false }.read(schema, &value, &[])
}

struct Reader<'a> {
    definitions: &'a Object,
    /// Whether text is read as the value it spells.
    spells: bool,
}

impl Reader<'_> {
    /// `inside` is the definitions being read already: one that refers to itself says nothing
    /// more.
    fn read(&self, schema: &Value, value: &Value, inside: &[&str]) -> Option<Value> {
        let Value::Object(schema) = schema else {
            return (schema == &Value::Bool(true)).then(|| value.clone());
        };
        let mut value = value.clone();
        if value == Value::Null && schema.get("nullable") == Some(&Value::Bool(true)) {
            return Some(value);
        }
        if let Some(pointer) = text(schema, "$ref").filter(|pointer| !inside.contains(pointer)) {
            let inside = [inside, &[pointer]].concat();
            value = self.read(self.definitions.get(pointer)?, &value, &inside)?;
        }
        for member in array(schema, "allOf") {
            value = self.read(member, &value, inside)?;
        }
        for keyword in ["anyOf", "oneOf"] {
            let branches = array(schema, keyword);
            if !branches.is_empty() {
                let read = branches.iter().filter_map(|branch| self.read(branch, &value, inside));
                let mut found: Vec<Value> = read.collect();
                // A branch that takes the value as it is comes before one that reads it otherwise.
                let place = found.iter().position(|other| *other == value).unwrap_or(0);
                value = (place < found.len()).then(|| found.swap_remove(place))?;
            }
        }
        let value = self.spelled(value, Types::of(schema))?;
        let is_listed = |values: &[Value]| values.iter().any(|other| is_same(other, &value));
        if schema.get("const").is_some_and(|other| !is_same(other, &value))
            || schema.contains_key("enum") && !is_listed(array(schema, "enum"))
            || !is_within(&value, schema)
        {
            return None;
        }
        let read = |schema: &Value, value: &Value| self.read(schema, value, inside);
        match value {
            Value::Array(items) => read_items(schema, &items, read).map(Value::from),
            Value::Object(entries) => {
                let keeps = |schema: &Value, value: &Value| {
                    conform(self.definitions, schema, value).as_ref() == Some(value)
                };
                read_entries(schema, &entries, read, keeps).map(Value::from)
            }
            Value::String(spelling) => {
                let is_spelled =
                    text(schema, "format").is_none_or(|format| is_format(format, &spelling));
                is_spelled.then_some(Value::String(spelling))
            }
            value => Some(value),
        }
    }

    /// The value as one of the types: itself, or what its text spells.
    fn spelled(&self, value: Value, types: Types) -> Option<Value> {
        if types.contains(Types::of_value(&value)) {
            // `7.0` where only an integer may be is `7`.
            let digits = integer(&value).filter(|_| !types.contains(Types::NUMBER));
            let whole = digits.map(|digits| Value::Number(Rc::from(digits)));
            return Some(whole.unwrap_or(value));
        }
        let other = match &value {
            _ if !self.spells => return None,
            Value::String(text) if ["true", "false"].contains(&text.as_ref()) => {
                Value::Bool(text.as_ref() == "true")
            }
            Value::String(text) => {
                let digits = text.trim();
                let digits = digits.strip_prefix('+').unwrap_or(digits);
                let number: serde_json::Number = digits.parse().ok()?;
                return self.spelled(Value::Number(Rc::from(number.as_str())), types);
            }
            Value::Number(text) => Value::String(Rc::clone(text)),
            Value::Bool(value) => Value::from(if *value { "true" } else { "false" }),
            _ => return None,
        };
        types.contains(Types::of_value(&other)).then_some(other)
    }
}

fn read_items(
    schema: &Object,
    items: &[Value],
    read: impl Fn(&Value, &Value) -> Option<Value>,
) -> Option<Vec<Value>> {
    let (prefix, rest) = match schema.get("items") {
        Some(Value::Array(prefix)) => (prefix.as_ref(), schema.get("additionalItems")),
        rest => (array(schema, "prefixItems"), rest),
    };
    let rest = rest.or_else(|| schema.get("unevaluatedItems"));
    let place = |index: usize| prefix.get(index).or(rest);
    items
        .iter()
        .enumerate()
        .map(|(index, item)| place(index).map_or_else(|| Some(item.clone()), |at| read(at, item)))
        .collect()
}

fn read_entries(
    schema: &Object,
    entries: &Object,
    read: impl Fn(&Value, &Value) -> Option<Value>,
    keeps: impl Fn(&Value, &Value) -> bool,
) -> Option<Object> {
    if !required(schema).all(|name| entries.contains_key(name)) {
        return None;
    }
    let properties = object(schema, "properties");
    // Which keys a pattern is about is Python's to say. A key beside one has to be a value of
    // each pattern as it is written.
    let patterns = object(schema, "patternProperties");
    let others = schema.get("additionalProperties").filter(|_| patterns.is_none());
    entries
        .iter()
        .map(|(key, value)| {
            let held = properties.and_then(|properties| properties.get(key)).or(others);
            let read = held.map_or_else(|| Some(value.clone()), |schema| read(schema, value))?;
            let is_kept = held.is_some()
                || patterns.into_iter().flat_map(Object::values).all(|schema| keeps(schema, value));
            is_kept.then(|| (Rc::clone(key), read))
        })
        .collect()
}

/// Whether a text is what Pydantic reads the format from. It reads the default of a date or an
/// address as it does an input, so one it refuses would refuse every value that leaves it out.
fn is_format(format: &str, text: &str) -> bool {
    match format {
        "date" => is_date(text),
        "date-time" => text.split_once(['T', 't', ' ']).is_some_and(|(date, time)| {
            let zone = time.rfind(['Z', 'z', '+', '-']);
            is_date(date) && zone.is_some_and(|zone| time.get(..zone).is_some_and(is_time))
        }),
        "time" => {
            let zone = text.find(['Z', 'z', '+', '-']).unwrap_or(text.len());
            text.get(..zone).is_some_and(is_time)
        }
        "duration" => text.starts_with('P') && text.len() > 2,
        "email" | "idn-email" => text.split_once('@').is_some_and(|(name, host)| {
            !name.is_empty() && host.contains('.') && !host.contains(['@', ' '])
        }),
        "ipv4" => text.parse::<std::net::Ipv4Addr>().is_ok(),
        "ipv6" => text.parse::<std::net::Ipv6Addr>().is_ok(),
        "iri" | "uri" | "url" => text.split_once(':').is_some_and(|(scheme, rest)| {
            let is_scheme = scheme.starts_with(|first: char| first.is_ascii_alphabetic())
                && scheme
                    .bytes()
                    .all(|byte| byte.is_ascii_alphanumeric() || b"+-.".contains(&byte));
            is_scheme && !rest.trim_start_matches('/').is_empty() && !rest.contains(' ')
        }),
        "uuid" => {
            let digits: Vec<&str> = text.split('-').collect();
            digits.iter().map(|part| part.len()).eq([8, 4, 4, 4, 12])
                && digits.concat().bytes().all(|byte| byte.is_ascii_hexdigit())
        }
        _ => true,
    }
}

fn is_date(text: &str) -> bool {
    let parts: Vec<Option<u32>> = text.split('-').map(|part| part.parse().ok()).collect();
    let [Some(year), Some(month), Some(day)] = parts.as_slice() else { return false };
    let is_leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
    let last = match month {
        2 if is_leap => 29,
        2 => 28,
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    };
    text.len() == 10 && *year > 0 && (1..=12).contains(month) && (1..=last).contains(day)
}

fn is_time(text: &str) -> bool {
    let (clock, fraction) = text.split_once('.').unwrap_or((text, "0"));
    let parts: Vec<Option<u32>> = clock.split(':').map(|part| part.parse().ok()).collect();
    let is_clock = match parts.as_slice() {
        [Some(hour), Some(minute)] => *hour < 24 && *minute < 60,
        [Some(hour), Some(minute), Some(second)] => *hour < 24 && *minute < 60 && *second < 60,
        _ => false,
    };
    is_clock
        && clock.split(':').all(|part| part.len() == 2)
        && !fraction.is_empty()
        && fraction.bytes().all(|byte| byte.is_ascii_digit())
}

/// A number as a float writes it: `7` is `7.0`.
pub fn as_float(value: &Value) -> Option<String> {
    integer(value).map(|digits| format!("{digits}.0"))
}

#[cfg(test)]
mod tests {
    use serde_json::{Value as Json, json};

    use super::*;

    fn definitions(definitions: &Json) -> Object {
        Value::from(definitions).as_object().cloned().unwrap()
    }

    fn conformed(schema: &Json, value: &Json) -> Option<Json> {
        let definitions = definitions(&json!({
            "/$defs/Mode": { "enum": ["fast", "safe"] },
            "/$defs/Node": { "$ref": "/$defs/Node" },
        }));
        let conformed = conform(&definitions, &Value::from(schema), &Value::from(value));
        conformed.as_ref().map(Value::to_json)
    }

    #[test]
    fn keeps_a_value_of_the_schema() {
        for (schema, value) in [
            (json!({}), json!("anything")),
            (json!({ "type": "integer" }), json!(7)),
            (json!({ "type": "number", "minimum": 1 }), json!(1)),
            (json!({ "type": ["string", "null"] }), json!(null)),
            (json!({ "type": "string", "nullable": true }), json!(null)),
            (json!({ "$ref": "/$defs/Mode" }), json!("fast")),
            (json!({ "$ref": "/$defs/Node" }), json!(1)),
            (json!({ "allOf": [{ "$ref": "/$defs/Mode" }] }), json!("safe")),
            (json!({ "anyOf": [{ "type": "number" }, { "type": "string" }] }), json!("7")),
            (json!({ "type": "array", "items": { "type": "string" } }), json!(["a"])),
            (json!({ "type": "string", "format": "date" }), json!("2024-02-29")),
            (json!({ "type": "string", "format": "date-time" }), json!("2026-01-01T00:00:00Z")),
            (
                json!({ "type": "string", "format": "date-time" }),
                json!("2026-01-01T00:00:00.5+09:00"),
            ),
            (json!({ "type": "string", "format": "uri" }), json!("https://example.com")),
            (json!({ "type": "string", "format": "password" }), json!("x")),
        ] {
            assert_eq!(conformed(&schema, &value), Some(value), "{schema}");
        }
    }

    #[test]
    fn reads_a_value_its_text_spells() {
        for (schema, value, expected) in [
            (json!({ "type": "number" }), json!("0.5"), json!(0.5)),
            (json!({ "type": "integer" }), json!(7.0), json!(7)),
            (json!({ "type": "integer" }), json!("7.0"), json!(7)),
            (json!({ "type": "boolean" }), json!("true"), json!(true)),
            (json!({ "type": "string" }), json!(7), json!("7")),
            (json!({ "items": { "type": "integer" } }), json!(["4", 5]), json!([4, 5])),
            (
                json!({ "properties": { "a": { "type": "integer" } } }),
                json!({ "a": "1", "b": 2 }),
                json!({ "a": 1, "b": 2 }),
            ),
        ] {
            assert_eq!(conformed(&schema, &value), Some(expected), "{schema}");
        }
    }

    #[test]
    fn drops_what_is_no_value_of_the_schema() {
        for (schema, value) in [
            (json!({ "type": "integer" }), json!("null")),
            (json!({ "type": "integer" }), json!(1.5)),
            (json!({ "type": "string" }), json!(null)),
            (json!({ "$ref": "/$defs/Mode" }), json!("'fast'")),
            (json!({ "patternProperties": { "^n": { "type": "integer" } } }), json!({ "n": "2" })),
            (json!({ "type": "integer", "minimum": 1 }), json!(0)),
            (json!({ "type": "integer", "format": "uint32" }), json!(-1)),
            (json!({ "type": "string", "minLength": 1 }), json!("")),
            (json!({ "const": 1 }), json!(true)),
            (json!({ "type": "string", "anyOf": [{ "type": "boolean" }] }), json!(false)),
            (json!({ "allOf": [{ "type": "boolean" }, { "type": "string" }] }), json!("true")),
            (json!({ "oneOf": [{ "type": "number" }] }), json!([])),
            (json!({ "required": ["a"] }), json!({})),
            (json!({ "additionalProperties": false }), json!({ "a": 1 })),
            (json!({ "prefixItems": [true], "items": false }), json!([1, 2])),
            (json!({ "format": "date" }), json!("2023-02-29")),
            (json!({ "format": "date-time" }), json!("now")),
            // Without an offset it is no moment, which `AwareDatetime` refuses.
            (json!({ "format": "date-time" }), json!("2026-01-01T00:00:00")),
            (json!({ "format": "email" }), json!("nobody")),
            (json!({ "format": "uri" }), json!("")),
            (json!({ "format": "ipv4" }), json!("256.0.0.1")),
            (json!({ "format": "uuid" }), json!("0")),
        ] {
            assert_eq!(conformed(&schema, &value), None, "{schema}");
        }
    }

    #[test]
    fn tells_whether_a_listed_value_is_one_of_a_schema() {
        let definitions = definitions(&json!({
            "/$defs/Kind": { "oneOf": [{ "const": "a" }, { "const": 1 }] },
            "/$defs/Loop": { "$ref": "/$defs/Loop" },
        }));
        for (schema, value, expected) in [
            (json!(true), json!("a"), Some(true)),
            (json!(false), json!("a"), Some(false)),
            (json!({ "type": "string", "description": "x" }), json!("a"), Some(true)),
            (json!({ "type": "string" }), json!(1), Some(false)),
            (json!({ "type": "string", "nullable": true }), json!(null), Some(true)),
            (json!({ "$ref": "/$defs/Kind" }), json!("a"), Some(true)),
            (json!({ "$ref": "/$defs/Kind" }), json!("b"), Some(false)),
            (json!({ "$ref": "/$defs/Loop" }), json!("b"), Some(true)),
            (json!({ "enum": ["a", 1.0] }), json!(1), Some(true)),
            (json!({ "const": 1 }), json!(true), Some(false)),
            (json!({ "maxLength": 1 }), json!("ab"), Some(false)),
            (json!({ "format": "uuid" }), json!("a"), Some(true)),
            (
                json!({ "allOf": [{ "type": "string" }, { "minLength": 2 }] }),
                json!("a"),
                Some(false),
            ),
            (
                json!({ "anyOf": [{ "type": "string" }, { "pattern": "x" }] }),
                json!("a"),
                Some(true),
            ),
            (json!({ "oneOf": [{ "type": "string" }, { "const": "a" }] }), json!("a"), Some(false)),
            (json!({ "not": { "const": "a" } }), json!("a"), Some(false)),
            // A pattern is Pydantic's to match, unless something else settles it.
            (json!({ "pattern": "^a" }), json!("a"), None),
            (json!({ "pattern": "^a", "type": "integer" }), json!("a"), Some(false)),
            (json!({ "not": { "pattern": "^a" } }), json!("a"), None),
            (json!({ "anyOf": [{ "type": "integer" }, { "pattern": "x" }] }), json!("a"), None),
        ] {
            let answer = admits(&definitions, &Value::from(&schema), &Value::from(&value));
            assert_eq!(answer, expected, "{schema} {value}");
        }
    }
}
