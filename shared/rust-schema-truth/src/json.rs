//! JSON as the generator passes it around. A copy of a value shares what is in it, so a schema is
//! taken apart and put together again without its parts being copied.

use std::rc::Rc;

use indexmap::IndexMap;
use rustc_hash::FxBuildHasher;

/// An object, in the order it is written.
pub type Object = IndexMap<Rc<str>, Value, FxBuildHasher>;

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Value {
    Null,
    Bool(bool),
    /// A number as it is written: `1e400` and a 30-digit bound are what they say.
    Number(Rc<str>),
    String(Rc<str>),
    Array(Rc<[Self]>),
    Object(Rc<Object>),
}

impl Value {
    pub fn object<'a, I: IntoIterator<Item = (&'a str, Self)>>(entries: I) -> Self {
        Self::from(
            entries.into_iter().map(|(key, value)| (Rc::from(key), value)).collect::<Object>(),
        )
    }

    /// `{ "$ref": … }`
    pub fn reference(pointer: &Rc<str>) -> Self {
        Self::object([("$ref", Self::String(Rc::clone(pointer)))])
    }

    /// `{ "allOf": […] }`, with each member once, and the members of one that says nothing else in
    /// its place: what is put together again from the same schemas is the same schema.
    pub fn all_of(members: Vec<Self>) -> Self {
        let mut found: Vec<Self> = Vec::with_capacity(members.len());
        for member in members {
            let only = member.as_object().filter(|schema| schema.len() == 1);
            let inner = only.and_then(|schema| schema.get("allOf")).and_then(Self::as_array);
            for member in inner.unwrap_or_else(|| std::slice::from_ref(&member)) {
                if !found.contains(member) {
                    found.push(member.clone());
                }
            }
        }
        Self::object([("allOf", Self::from(found))])
    }

    pub fn as_str(&self) -> Option<&str> {
        match self {
            Self::String(text) => Some(text),
            _ => None,
        }
    }

    pub fn as_array(&self) -> Option<&[Self]> {
        match self {
            Self::Array(items) => Some(items),
            _ => None,
        }
    }

    pub fn as_object(&self) -> Option<&Object> {
        match self {
            Self::Object(entries) => Some(entries),
            _ => None,
        }
    }

    /// The way back, for a test to compare with what it wrote.
    #[cfg(test)]
    pub fn to_json(&self) -> serde_json::Value {
        match self {
            Self::Null => serde_json::Value::Null,
            Self::Bool(value) => serde_json::Value::Bool(*value),
            Self::Number(text) => serde_json::from_str(text).unwrap(),
            Self::String(text) => serde_json::Value::from(text.as_ref()),
            Self::Array(items) => items.iter().map(Self::to_json).collect(),
            Self::Object(entries) => {
                entries.iter().map(|(key, value)| (key.to_string(), value.to_json())).collect()
            }
        }
    }
}

impl From<bool> for Value {
    fn from(value: bool) -> Self {
        Self::Bool(value)
    }
}

impl From<&str> for Value {
    fn from(text: &str) -> Self {
        Self::String(Rc::from(text))
    }
}

impl From<Vec<Self>> for Value {
    fn from(items: Vec<Self>) -> Self {
        Self::Array(Rc::from(items))
    }
}

impl From<Object> for Value {
    fn from(entries: Object) -> Self {
        Self::Object(Rc::new(entries))
    }
}

impl From<&serde_json::Value> for Value {
    fn from(value: &serde_json::Value) -> Self {
        match value {
            serde_json::Value::Null => Self::Null,
            serde_json::Value::Bool(value) => Self::Bool(*value),
            serde_json::Value::Number(number) => Self::Number(Rc::from(number.as_str())),
            serde_json::Value::String(text) => Self::from(text.as_str()),
            serde_json::Value::Array(items) => {
                Self::from(items.iter().map(Self::from).collect::<Vec<_>>())
            }
            serde_json::Value::Object(entries) => {
                Self::object(entries.iter().map(|(key, value)| (key.as_str(), Self::from(value))))
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    #[test]
    fn the_same_schemas_together_are_the_same_schema() {
        let [text, short] = [json!({ "type": "string" }), json!({ "maxLength": 3 })]
            .map(|value| Value::from(&value));
        let both = Value::all_of(vec![text.clone(), short.clone()]);
        assert_eq!(
            both,
            Value::from(&json!({ "allOf": [{ "type": "string" }, { "maxLength": 3 }] }))
        );
        assert_eq!(Value::all_of(vec![both.clone(), short, text]), both);
    }
}
