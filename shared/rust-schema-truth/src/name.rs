//! Python names for what a schema calls by any text.

use std::borrow::Cow;

use unicode_ident::{is_xid_continue, is_xid_start};
use unicode_normalization::UnicodeNormalization as _;

const KEYWORDS: [&str; 35] = [
    "False", "None", "True", "and", "as", "assert", "async", "await", "break", "class", "continue",
    "def", "del", "elif", "else", "except", "finally", "for", "from", "global", "if", "import",
    "in", "is", "lambda", "nonlocal", "not", "or", "pass", "raise", "return", "try", "while",
    "with", "yield",
];

/// What `BaseModel` already has under a public name: a field of the same name would hide it, and
/// Pydantic warns about the ones that start with `model_validate` and `model_dump`.
const MODEL_ATTRIBUTES: [&str; 15] = [
    "construct",
    "copy",
    "dict",
    "from_orm",
    "json",
    "model_computed_fields",
    "model_config",
    "model_construct",
    "model_copy",
    "model_extra",
    "model_fields",
    "model_fields_set",
    "parse_file",
    "parse_obj",
    "parse_raw",
];
const MODEL_METHODS: [&str; 8] = [
    "model_json_schema",
    "model_parametrized_name",
    "model_post_init",
    "model_rebuild",
    "schema",
    "schema_json",
    "update_forward_refs",
    "validate",
];
const PROTECTED_PREFIXES: [&str; 2] = ["model_dump", "model_validate"];

pub fn is_keyword(name: &str) -> bool {
    KEYWORDS.contains(&name)
}

/// Whether a model cannot have a field of this name.
pub fn is_reserved_field(name: &str) -> bool {
    is_keyword(name)
        || MODEL_ATTRIBUTES.contains(&name)
        || MODEL_METHODS.contains(&name)
        || PROTECTED_PREFIXES.iter().any(|prefix| name.starts_with(prefix))
}

/// The form Python reads every name in. ASCII is in it already.
fn normalized(text: &str) -> Cow<'_, str> {
    if text.is_ascii() { Cow::Borrowed(text) } else { Cow::Owned(text.nfkc().collect()) }
}

/// A class name: `user_profile`, `user-profile` and `User Profile` are all `UserProfile`.
pub fn pascal_case(text: &str) -> String {
    let mut name = String::with_capacity(text.len());
    let mut is_start = true;
    for character in normalized(text).chars() {
        if !is_xid_continue(character) || character == '_' {
            is_start = true;
        } else if is_start {
            name.extend(character.to_uppercase());
            is_start = false;
        } else {
            name.push(character);
        }
    }
    if name.starts_with(is_xid_start) { name } else { format!("Model{name}") }
}

/// `AddressIf` and `_AddressIf` are both `address_if`.
pub fn snake_case(name: &str) -> String {
    let mut snake = String::with_capacity(name.len());
    let mut previous: Option<char> = None;
    let mut characters = name.trim_start_matches('_').chars().peekable();
    while let Some(character) = characters.next() {
        let is_word_start = character.is_uppercase()
            && previous.is_some_and(|previous| {
                !previous.is_uppercase()
                    || characters.peek().is_some_and(|next| next.is_lowercase())
            });
        if is_word_start && previous != Some('_') {
            snake.push('_');
        }
        snake.extend(character.to_lowercase());
        previous = Some(character);
    }
    snake
}

/// The attribute a property is read by, before it is told apart from the names already taken: the
/// property's own name wherever Python can spell it. A leading underscore would make the field
/// private, so it goes.
pub fn attribute(property: &str) -> String {
    let name: String = normalized(property)
        .chars()
        .map(|character| if is_xid_continue(character) { character } else { '_' })
        .collect();
    let name = name.trim_start_matches('_');
    match name.chars().next() {
        None => "field".to_owned(),
        Some(first) if is_xid_start(first) => name.to_owned(),
        Some(_) => format!("field_{name}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_a_class() {
        for (text, expected) in [
            ("User", "User"),
            ("user_profile", "UserProfile"),
            ("line-item", "LineItem"),
            ("User Profile", "UserProfile"),
            ("HTTPServer", "HTTPServer"),
            ("userProfile", "UserProfile"),
            ("com.example.Pet", "ComExamplePet"),
            ("3d-model", "Model3dModel"),
            ("ユーザー", "ユーザー"),
            ("", "Model"),
            ("---", "Model"),
        ] {
            assert_eq!(pascal_case(text), expected, "{text}");
        }
    }

    #[test]
    fn names_a_constant_after_a_class() {
        for (text, expected) in [
            ("AddressIf", "address_if"),
            ("_AddressIf", "address_if"),
            ("HTTPServer", "http_server"),
            ("User2", "user2"),
            ("A", "a"),
        ] {
            assert_eq!(snake_case(text), expected, "{text}");
        }
    }

    #[test]
    fn names_an_attribute() {
        for (text, expected) in [
            ("name", "name"),
            ("firstName", "firstName"),
            ("first-name", "first_name"),
            ("$schema", "schema"),
            ("_id", "id"),
            ("@type", "type"),
            ("1st", "field_1st"),
            ("", "field"),
            ("名前", "名前"),
            ("ｎａｍｅ", "name"),
        ] {
            assert_eq!(attribute(text), expected, "{text}");
        }
    }

    #[test]
    fn keeps_a_model_its_own_names() {
        for name in ["class", "schema", "json", "copy", "model_config", "model_dump_x"] {
            assert!(is_reserved_field(name), "{name}");
        }
        for name in ["type", "id", "date", "model_id", "match"] {
            assert!(!is_reserved_field(name), "{name}");
        }
    }
}
