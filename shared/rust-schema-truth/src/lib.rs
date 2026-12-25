//! JSON Schema in, the source of a validation library's schemas out.
//!
//! ```
//! let schema = serde_json::json!({
//!     "title": "User",
//!     "type": "object",
//!     "properties": { "name": { "type": "string" }, "age": { "type": "integer", "minimum": 0 } },
//!     "required": ["name"],
//! });
//! let source = schema_truth::schema_to_pydantic(&schema)?;
//! assert!(source.contains("age: Annotated[StrictInt, Field(ge=0)] | MISSING = MISSING"));
//! # Ok::<(), schema_truth::DocumentError>(())
//! ```

mod document;
mod error;
mod json;
mod merge;
mod module;
mod name;
mod pattern;
mod pydantic;
mod python;
mod schema;
mod value;

use serde_json::Value;

pub use error::DocumentError;

/// Reads a JSON document.
///
/// # Errors
///
/// When the text is not JSON.
pub fn from_json(text: &str) -> Result<Value, DocumentError> {
    serde_json::from_str(text).map_err(|error| DocumentError::Syntax(error.to_string()))
}

/// Reads a YAML document by the core schema of YAML 1.2, in which `no` is a text.
///
/// # Errors
///
/// When the text is not one YAML document, or holds what JSON cannot: a key that is `null`, a
/// number that is not finite.
pub fn from_yaml(text: &str) -> Result<Value, DocumentError> {
    // No budget: the default one stops at 250,000 nodes and at 64 levels, and a document the
    // reader wrote can be larger than that. Nesting and the expansion of aliases stay limited.
    let options =
        serde_saphyr::options! { budget: None, strict_booleans: true, with_snippet: false };
    serde_saphyr::from_str_with_options(text, options).map_err(|error| {
        DocumentError::Syntax(error.render_with_formatter(&serde_saphyr::UserMessageFormatter))
    })
}

/// Generates the Pydantic models of a JSON Schema document, as the source of a Python module.
///
/// # Errors
///
/// When the document is no JSON Schema, or a `$ref` in it names nothing it holds.
pub fn schema_to_pydantic(schema: &Value) -> Result<String, DocumentError> {
    document::Document::read(schema).map(pydantic::generate)
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    #[test]
    fn reads_a_json_document_as_it_is_written() {
        assert_eq!(
            from_json(r#"{ "b": 1.50, "a": 1e400 }"#).unwrap().to_string(),
            r#"{"b":1.50,"a":1e+400}"#
        );
        assert_eq!(
            from_json("{").unwrap_err().to_string(),
            "EOF while parsing an object at line 1 column 1"
        );
    }

    #[test]
    fn reads_a_yaml_document_by_the_core_schema() {
        for (text, expected) in [
            (
                "enum: [NO, yes, On, true, ~, '1', 1, 1.5]",
                json!({ "enum": ["NO", "yes", "On", true, null, "1", 1, 1.5] }),
            ),
            ("default: 2024-01-01", json!({ "default": "2024-01-01" })),
            (
                "a: &a { type: string }\nb: *a",
                json!({ "a": { "type": "string" }, "b": { "type": "string" } }),
            ),
            (r#"{ "type": "string" }"#, json!({ "type": "string" })),
            ("true", json!(true)),
        ] {
            assert_eq!(from_yaml(text), Ok(expected), "{text}");
        }
        for (text, expected) in [
            ("a: [1", "unclosed bracket '[' at line 1, column 4"),
            ("a: 1\na: 2", "duplicate mapping key `a` is not allowed here at line 2, column 1"),
            ("maximum: .inf", "value `.inf` is not a finite number at line 1, column 10"),
        ] {
            assert_eq!(from_yaml(text), Err(DocumentError::Syntax(expected.to_owned())), "{text}");
        }
    }

    #[test]
    fn a_document_that_is_no_schema_is_an_error() {
        for (schema, expected) in [
            (json!(1), DocumentError::NotASchema),
            (json!([]), DocumentError::NotASchema),
            (json!({ "$ref": "#/$defs/A" }), DocumentError::Reference("#/$defs/A".to_owned())),
            (json!({ "$ref": "./a.json" }), DocumentError::Reference("./a.json".to_owned())),
        ] {
            assert_eq!(schema_to_pydantic(&schema), Err(expected), "{schema}");
        }
    }
}
