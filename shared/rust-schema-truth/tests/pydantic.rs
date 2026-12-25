//! What a fixture is too much for: one schema, and the declarations it makes.

use schema_truth::{DocumentError, schema_to_pydantic};
use serde_json::{Value, json};

/// The declarations of a module, without what it imports.
fn declarations(schema: &Value) -> Result<Vec<String>, DocumentError> {
    let source = schema_to_pydantic(schema)?;
    let is_import = |line: &&str| {
        line.is_empty() || line.starts_with(['f', 'i', ' ', ')']) && !line.contains(" = ")
    };
    Ok(source.lines().skip_while(is_import).map(str::to_owned).collect())
}

#[test]
fn a_type_with_null() {
    for (schema, expected) in [
        (json!({ "type": "string", "nullable": true }), "Model = str | None"),
        (json!({ "type": ["null", "string"] }), "Model = str | None"),
        (json!({ "type": "null" }), "Model = None"),
        (json!({ "enum": ["a", null] }), "Model = Literal[\"a\"] | None"),
        (
            json!({ "allOf": [{ "type": "string", "nullable": true }, { "minLength": 1 }] }),
            "Model = Annotated[str, Field(min_length=1)] | None",
        ),
        // One part of the schema refuses what the other allows.
        (
            json!({ "allOf": [{ "type": "string", "nullable": true }, { "type": "string" }] }),
            "Model = str",
        ),
        // Pydantic asks a predicate nothing about `None`, so a validator does.
        (
            json!({ "type": ["string", "null"], "not": { "const": null } }),
            "Model = Annotated[str | None, BeforeValidator(_model_not.validate_python)]",
        ),
    ] {
        let source = declarations(&schema).unwrap();
        assert_eq!(source.last().map(String::as_str), Some(expected), "{schema}");
    }
}

/// `None | None` is an error to Python, so a name for `null` is never one side of a union.
#[test]
fn a_name_for_null() {
    let schema = json!({ "$defs": {
        "Null": { "type": "null" },
        "Again": { "$ref": "#/$defs/Null" },
        "Both": { "anyOf": [{ "$ref": "#/$defs/Null" }, { "$ref": "#/$defs/Again" }] },
        "Text": { "anyOf": [{ "$ref": "#/$defs/Again" }, { "type": "string" }] },
    } });
    assert_eq!(
        declarations(&schema).unwrap().join("\n"),
        "Null = None\n\nAgain = None\n\nBoth = None\n\nText = str | None"
    );
}

/// A definition that applies to itself in place says nothing by it, and only has to end.
#[test]
fn a_definition_in_itself() {
    for (schema, expected) in [
        (
            json!({ "$defs": { "A": { "$ref": "#/$defs/B" }, "B": { "$ref": "#/$defs/A" } } }),
            "B = Any\n\nA = Any",
        ),
        (json!({ "title": "A", "allOf": [{ "$ref": "#" }, { "type": "string" }] }), "A = str"),
        (
            json!({ "title": "A", "anyOf": [{ "$ref": "#" }, { "type": "string" }] }),
            "A = TypeAliasType(\"A\", \"A | str\")",
        ),
        (
            json!({ "title": "A", "not": { "$ref": "#" } }),
            "A = Annotated[Any, Predicate(lambda v: not _is_a_not(v))]\n\
             \n\
             _is_a_not = TypeAdapter(A).validator.isinstance_python",
        ),
        (
            json!({ "$defs": {
                "A": { "allOf": [{ "$ref": "#/$defs/B" }], "properties": { "a": {} } },
                "B": { "allOf": [{ "$ref": "#/$defs/A" }], "properties": { "b": {} } },
            } }),
            "class B(BaseModel):\n    \
                 b: Any | MISSING = MISSING\n    \
                 a: Any | MISSING = MISSING\n\
             \n\n\
             class A(BaseModel):\n    \
                 a: Any | MISSING = MISSING\n    \
                 b: Any | MISSING = MISSING",
        ),
    ] {
        assert_eq!(declarations(&schema).unwrap().join("\n"), expected, "{schema}");
    }
}

/// A model that narrows a property to a model that narrows it again is one model.
#[test]
fn a_model_that_narrows_itself() {
    let schema = json!({
        "title": "Tree",
        "type": "object",
        "properties": { "left": {
            "properties": { "left": {} },
            "oneOf": [{ "properties": { "leaf": {} } }, { "$ref": "#" }],
        } },
    });
    let classes: Vec<String> = declarations(&schema)
        .unwrap()
        .into_iter()
        .filter(|line| line.starts_with("class "))
        .collect();
    assert_eq!(
        classes,
        [
            "class TreeLeftBase(BaseModel):",
            "class TreeLeft1(TreeLeftBase):",
            "class TreeLeftTreeLeft1(TreeLeftBase):",
            "class Tree(BaseModel):",
            "class TreeLeftTree(TreeLeftBase, Tree):",
        ],
    );
}

/// No step of a chain of definitions is one of the call stack, which a test has two megabytes of.
#[test]
fn a_long_chain_of_definitions() {
    // The last one refers to the first, or to itself.
    for (kind, length, is_ring) in [
        (json!({ "$ref": "" }), 2_000, true),
        (json!({ "type": "array", "items": { "$ref": "" } }), 2_000, true),
        (json!({ "type": "object", "properties": { "next": { "$ref": "" } } }), 2_000, true),
        (json!({ "anyOf": [{ "$ref": "" }, { "type": "string" }] }), 2_000, true),
        (json!({ "allOf": [{ "$ref": "" }], "properties": { "own": {} } }), 500, false),
    ] {
        let text = kind.to_string();
        let definitions = (0..length).map(|index| {
            let next = if is_ring { (index + 1) % length } else { (index + 1).min(length - 1) };
            let next = format!("\"#/$defs/D{next}\"");
            (format!("D{index}"), serde_json::from_str(&text.replace("\"\"", &next)).unwrap())
        });
        let schema = json!({ "$defs": Value::Object(definitions.collect()) });
        let source = schema_to_pydantic(&schema).unwrap();
        let is_declared = |line: &&str| line.starts_with('D') || line.starts_with("class ");
        assert_eq!(source.lines().filter(is_declared).count(), length, "{kind}");
    }
}

/// An attribute is one property's, in a model and in those that inherit from it.
#[test]
fn a_property_with_the_attribute_of_another() {
    let schema = json!({ "$defs": {
        "A": { "type": "object", "properties": { "first-name": { "type": "string" } } },
        "B": { "type": "object", "properties": { "first_name": { "type": "string" } } },
        "C": { "allOf": [{ "$ref": "#/$defs/A" }], "properties": { "first_name": {} } },
        "D": { "allOf": [{ "$ref": "#/$defs/A" }, { "$ref": "#/$defs/B" }] },
    } });
    let source = declarations(&schema).unwrap();
    let fields: Vec<&str> = source
        .iter()
        .filter(|line| line.starts_with("class ") || line.contains("name"))
        .map(|line| line.trim_start())
        .collect();
    assert_eq!(
        fields,
        [
            "class A(BaseModel):",
            "first_name: str | MISSING = Field(default=MISSING, alias=\"first-name\")",
            "class B(BaseModel):",
            "first_name: str | MISSING = MISSING",
            "class C(A):",
            "first_name_: Any | MISSING = Field(default=MISSING, alias=\"first_name\")",
            "class D(A, B):",
            "first_name_: str | MISSING = Field(default=MISSING, alias=\"first_name\")",
        ],
    );
}
