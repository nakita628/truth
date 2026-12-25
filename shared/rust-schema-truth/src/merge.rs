//! Two sets of keywords as one that accepts what both do, where one can say it.

use std::cmp::Ordering;
use std::rc::Rc;

use crate::json::{Object, Value};
use crate::schema::{
    Types, accepts_everything, compare, integer, is_constraint, is_same, object, required,
};

/// The keywords that only mean something together: `items` starts where `prefixItems` ends.
const ITEMS: [&str; 7] = [
    "additionalItems",
    "contains",
    "items",
    "maxContains",
    "minContains",
    "prefixItems",
    "unevaluatedItems",
];
const CONDITION: [&str; 3] = ["else", "if", "then"];

/// `outer` and `member`, a member of its `allOf`, as one schema; `None` when no one schema says
/// both, such as two patterns.
pub fn merge(outer: &Object, member: &Object) -> Option<Object> {
    let one_sided = |group: &[&str]| {
        let is_silent =
            |schema: &Object| group.iter().all(|keyword| !schema.contains_key(*keyword));
        is_silent(outer)
            || is_silent(member)
            || group.iter().all(|keyword| outer.get(*keyword) == member.get(*keyword))
    };
    let has_only = |schema: &Object, only: &str| {
        ITEMS.iter().all(|keyword| *keyword == only || !schema.contains_key(*keyword))
    };
    // `unevaluatedItems` is about what no member looks at, wherever that is written.
    let is_one_list = one_sided(&ITEMS)
        || has_only(outer, "unevaluatedItems")
        || [outer, member].iter().all(|schema| has_only(schema, "items"));
    if !one_sided(&CONDITION)
        || !is_one_list
        || !keeps_the_scope(outer, member, &["additionalProperties"])
        || !keeps_the_scope(member, outer, &["additionalProperties", "unevaluatedProperties"])
    {
        return None;
    }
    let mut merged = outer.clone();
    for (keyword, right) in member {
        let value = match merged.get(keyword) {
            None => right.clone(),
            Some(left) if left == right => continue,
            Some(left) => merge_keyword(keyword, left, right)?,
        };
        merged.insert(Rc::clone(keyword), value);
    }
    merge_values(&mut merged)?;
    Some(merged)
}

/// Whether the keywords of `schema` that apply to the properties it does not name itself still
/// apply to the same ones beside those of `other`.
fn keeps_the_scope(schema: &Object, other: &Object, keywords: &[&str]) -> bool {
    let is_open =
        keywords.iter().all(|keyword| schema.get(*keyword).is_none_or(accepts_everything));
    let names = |keyword: &str| {
        object(other, keyword).is_none_or(|own| {
            own.keys()
                .all(|key| object(schema, keyword).is_some_and(|known| known.contains_key(key)))
        })
    };
    is_open || (names("properties") && names("patternProperties"))
}

fn merge_keyword(keyword: &str, left: &Value, right: &Value) -> Option<Value> {
    match keyword {
        "type" => {
            let both = Types::named(left).and(Types::named(right));
            (!both.is_empty()).then(|| both.to_value())
        }
        "required" => {
            let mut names = left.as_array()?.to_vec();
            for name in right.as_array()? {
                if !names.contains(name) {
                    names.push(name.clone());
                }
            }
            Some(Value::from(names))
        }
        "properties" | "patternProperties" | "dependentSchemas" => {
            let mut both = left.as_object()?.clone();
            for (key, right) in right.as_object()? {
                let value = match both.get(key) {
                    Some(left) if left != right => Value::all_of(vec![left.clone(), right.clone()]),
                    _ => right.clone(),
                };
                both.insert(Rc::clone(key), value);
            }
            Some(Value::from(both))
        }
        "items" | "propertyNames" | "additionalProperties" | "unevaluatedProperties" => {
            Some(Value::all_of(vec![left.clone(), right.clone()]))
        }
        "minimum" | "exclusiveMinimum" | "minLength" | "minItems" | "minProperties" => {
            Some(if order(left, right)?.is_lt() { right.clone() } else { left.clone() })
        }
        "maximum" | "exclusiveMaximum" | "maxLength" | "maxItems" | "maxProperties" => {
            Some(if order(left, right)?.is_gt() { right.clone() } else { left.clone() })
        }
        "multipleOf" => {
            let [left, right] = [left, right].map(|value| integer(value)?.parse::<u64>().ok());
            let step = least_common_multiple(left?, right?)?;
            Some(Value::Number(Rc::from(step.to_string())))
        }
        "uniqueItems" => {
            Some(Value::Bool(left == &Value::Bool(true) || right == &Value::Bool(true)))
        }
        "enum" => {
            let both = left.as_array()?.iter().filter(|value| {
                right
                    .as_array()
                    .is_some_and(|values| values.iter().any(|other| is_same(value, other)))
            });
            Some(Value::from(both.cloned().collect::<Vec<_>>()))
        }
        "const" if is_same(left, right) => Some(left.clone()),
        _ if !is_constraint(keyword) => Some(left.clone()),
        _ => None,
    }
}

fn order(left: &Value, right: &Value) -> Option<Ordering> {
    match (left, right) {
        (Value::Number(left), Value::Number(right)) => Some(compare(left, right)),
        _ => None,
    }
}

/// `const` is the one value `enum` could list, so what is left of both is one `enum`.
fn merge_values(schema: &mut Object) -> Option<()> {
    if let (Some(value), Some(values)) = (schema.get("const"), schema.get("enum")) {
        values.as_array()?.iter().find(|other| is_same(value, other))?;
        schema.shift_remove("enum");
    }
    Some(())
}

fn least_common_multiple(left: u64, right: u64) -> Option<u64> {
    let (mut divisor, mut rest) = (left, right);
    while let Some(next) = divisor.checked_rem(rest) {
        (divisor, rest) = (rest, next);
    }
    left.checked_div(divisor)?.checked_mul(right)
}

/// The names of the properties a schema declares or requires.
pub fn declared(schema: &Object) -> impl Iterator<Item = &str> {
    let properties =
        object(schema, "properties").into_iter().flat_map(|properties| properties.keys());
    let undeclared = required(schema).filter(|name| {
        !object(schema, "properties").is_some_and(|known| known.contains_key(*name))
    });
    properties.map(Rc::as_ref).chain(undeclared)
}

#[cfg(test)]
mod tests {
    use serde_json::{Value as Json, json};

    use super::*;

    fn merged(outer: &Json, member: &Json) -> Option<Json> {
        let [outer, member] = [outer, member].map(Value::from);
        merge(outer.as_object()?, member.as_object()?).map(|merged| Value::from(merged).to_json())
    }

    #[test]
    fn keeps_the_tighter_bound() {
        assert_eq!(
            merged(
                &json!({ "type": "number", "minimum": 1, "maximum": 9, "minLength": 2 }),
                &json!({ "type": "integer", "minimum": 3, "maximum": 10, "minLength": 1 }),
            ),
            Some(json!({ "type": ["integer"], "minimum": 3, "maximum": 9, "minLength": 2 })),
        );
        assert_eq!(
            merged(&json!({ "multipleOf": 4 }), &json!({ "multipleOf": 6 })),
            Some(json!({ "multipleOf": 12 }))
        );
        assert_eq!(
            merged(&json!({ "enum": ["a", 1, 2] }), &json!({ "enum": [2.0, "a"] })),
            Some(json!({ "enum": ["a", 2] })),
        );
        assert_eq!(
            merged(&json!({ "enum": ["a", "b"] }), &json!({ "const": "a" })),
            Some(json!({ "const": "a" }))
        );
    }

    #[test]
    fn joins_the_properties() {
        assert_eq!(
            merged(
                &json!({ "properties": { "a": { "type": "string" }, "b": {} }, "required": ["a"] }),
                &json!({ "properties": { "a": { "minLength": 1 }, "c": {} }, "required": ["a", "c"] }),
            ),
            Some(json!({
                "properties": { "a": { "allOf": [{ "type": "string" }, { "minLength": 1 }] }, "b": {}, "c": {} },
                "required": ["a", "c"],
            })),
        );
    }

    #[test]
    fn joins_the_items() {
        for (outer, member, expected) in [
            (
                json!({ "items": { "type": "string" } }),
                json!({ "items": { "minLength": 1 } }),
                json!({ "items": { "allOf": [{ "type": "string" }, { "minLength": 1 }] } }),
            ),
            (
                json!({ "unevaluatedItems": false }),
                json!({ "prefixItems": [true] }),
                json!({ "unevaluatedItems": false, "prefixItems": [true] }),
            ),
        ] {
            assert_eq!(merged(&outer, &member), Some(expected), "{outer} {member}");
        }
    }

    #[test]
    fn leaves_apart_what_one_schema_cannot_say() {
        for (outer, member) in [
            (json!({ "type": "string" }), json!({ "type": "integer" })),
            (json!({ "pattern": "a" }), json!({ "pattern": "b" })),
            (json!({ "anyOf": [true] }), json!({ "anyOf": [false] })),
            (json!({ "const": 1 }), json!({ "enum": [2] })),
            (json!({ "prefixItems": [true] }), json!({ "items": { "type": "string" } })),
            // About the items the member itself does not look at, which are all of them.
            (json!({ "prefixItems": [true] }), json!({ "unevaluatedItems": false })),
            (json!({ "if": true }), json!({ "if": false, "then": true })),
            // Closed over `a` alone, which the two together are not.
            (
                json!({ "properties": { "a": {} }, "additionalProperties": false }),
                json!({ "properties": { "b": {} } }),
            ),
            (
                json!({ "properties": { "a": {} } }),
                json!({ "properties": { "b": {} }, "unevaluatedProperties": false }),
            ),
        ] {
            assert_eq!(merged(&outer, &member), None, "{outer} {member}");
        }
    }
}
