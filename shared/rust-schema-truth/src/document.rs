//! A document as its root schema and the definitions it refers to.
//!
//! Every `$ref` is resolved here, once: afterwards it holds the JSON Pointer of a definition, and
//! a schema that is referred to where it stands (`#/properties/address`) is a definition too, with
//! a `$ref` in its place. What reads the document later only looks a pointer up.

use std::collections::VecDeque;
use std::rc::Rc;

use indexmap::IndexSet;
use rustc_hash::{FxBuildHasher, FxHashMap, FxHashSet};
use serde_json::Value as Json;

use crate::error::DocumentError;
use crate::json::{Object, Value};

/// The keywords that hold a schema, an array of them, and an object of them.
const SCHEMA: [&str; 12] = [
    "additionalItems",
    "additionalProperties",
    "contains",
    "contentSchema",
    "else",
    "if",
    "items",
    "not",
    "propertyNames",
    "then",
    "unevaluatedItems",
    "unevaluatedProperties",
];
const SCHEMA_ARRAY: [&str; 5] = ["allOf", "anyOf", "items", "oneOf", "prefixItems"];
const SCHEMA_MAP: [&str; 6] =
    ["$defs", "definitions", "dependencies", "dependentSchemas", "patternProperties", "properties"];

/// Where a document keeps its named definitions, OpenAPI's among them.
const DEFINITIONS: [&str; 3] = ["/definitions", "/$defs", "/components/schemas"];

/// The pointers of the definitions, in the order of the document.
type Pointers = IndexSet<Rc<str>, FxBuildHasher>;

#[derive(Debug)]
pub struct Document {
    /// Every definition by its pointer, in the order of the document. The root's pointer is empty.
    pub definitions: Object,
}

impl Document {
    pub fn read(root: &Json) -> Result<Self, DocumentError> {
        if !matches!(root, Json::Object(_) | Json::Bool(_)) {
            return Err(DocumentError::NotASchema);
        }
        let mut reader = Reader::new(root);
        for container in DEFINITIONS {
            if let Some(Json::Object(definitions)) = root.pointer(container) {
                for name in definitions.keys() {
                    let mut pointer = container.to_owned();
                    enter(&mut pointer, name);
                    reader.pointers.insert(Rc::from(pointer));
                }
            }
        }
        reader.visit_at("");
        for pointer in reader.pointers.clone() {
            reader.visit_at(&pointer);
        }
        // A `$ref` can point where nothing has looked yet, and what is there can hold another.
        let mut targets = FxHashMap::default();
        while let Some((at, base, reference)) = reader.references.pop_front() {
            let target = reader.target(&base, reference)?;
            reader.visit_at(&target);
            reader.pointers.insert(Rc::clone(&target));
            targets.insert(at, target);
        }
        let mut pointers = reader.pointers;
        pointers.shift_remove("");
        let mut hoist = Hoist { pointers: &pointers, targets, keys: FxHashMap::default() };
        let mut definitions = Object::with_capacity_and_hasher(pointers.len(), FxBuildHasher);
        definitions.insert(Rc::from(""), hoist.definition(root, ""));
        for pointer in &pointers {
            if let Some(schema) = root.pointer(pointer) {
                definitions.insert(Rc::clone(pointer), hoist.definition(schema, pointer));
            }
        }
        Ok(Self { definitions })
    }
}

/// The definition a schema is another name for: a `$ref` with nothing beside it but notes, or an
/// `allOf` of one.
pub fn alias_of(schema: &Object) -> Option<&Rc<str>> {
    let mut constraints =
        schema.iter().filter(|(keyword, _)| crate::schema::is_constraint(keyword));
    let (keyword, value) = constraints.next()?;
    if constraints.next().is_some() {
        return None;
    }
    match (keyword.as_ref(), value) {
        ("$ref", Value::String(pointer)) => Some(pointer),
        ("allOf", Value::Array(members)) => match members.as_ref() {
            [Value::Object(member)] => alias_of(member),
            _ => None,
        },
        _ => None,
    }
}

/// The last part of a pointer, which is what a definition is called.
pub fn name_of(pointer: &str) -> String {
    decode_token(pointer.rsplit('/').next().unwrap_or_default())
}

/// Finds the identifiers (`$id`, `$anchor`) and the references of a document.
struct Reader<'a> {
    root: &'a Json,
    pointers: Pointers,
    /// The definitions that are visited already.
    visited: FxHashSet<Rc<str>>,
    /// The pointer of each embedded document, by its URI.
    ids: FxHashMap<Rc<str>, String>,
    /// The pointer of each `uri#anchor`.
    anchors: FxHashMap<String, String>,
    /// The pointer of each schema with a reference, the base URI there, and the reference.
    references: VecDeque<(Rc<str>, Rc<str>, &'a str)>,
    /// The definition each reference names, once it is known: most are written many times.
    known: FxHashMap<(Rc<str>, &'a str), Rc<str>>,
}

impl<'a> Reader<'a> {
    fn new(root: &'a Json) -> Self {
        Self {
            root,
            pointers: Pointers::default(),
            visited: FxHashSet::default(),
            ids: FxHashMap::from_iter([(Rc::from(""), String::new())]),
            anchors: FxHashMap::default(),
            references: VecDeque::new(),
            known: FxHashMap::default(),
        }
    }

    /// Reads the schema at a pointer, under the base URI of the document around it.
    fn visit_at(&mut self, pointer: &str) {
        if self.visited.contains(pointer) {
            return;
        }
        if let Some(schema) = self.root.pointer(pointer) {
            let base = self
                .ids
                .iter()
                .filter(|(_, root)| {
                    pointer.strip_prefix(root.as_str()).is_some_and(|rest| rest.starts_with('/'))
                })
                .max_by_key(|(uri, root)| (root.len(), uri.len()))
                .map_or_else(|| Rc::from(""), |(uri, _)| Rc::clone(uri));
            self.visited.insert(Rc::from(pointer));
            self.visit(schema, &mut pointer.to_owned(), &base);
        }
    }

    /// `at` is the pointer of the schema, and is that again afterwards.
    fn visit(&mut self, schema: &'a Json, at: &mut String, base: &Rc<str>) {
        let Json::Object(schema) = schema else { return };
        if let Some(pointer) = self.pointers.get(at.as_str()) {
            self.visited.insert(Rc::clone(pointer));
        }
        let text = |keyword: &str| schema.get(keyword).and_then(Json::as_str);
        let mut base = Rc::clone(base);
        if let Some(id) = text("$id").or_else(|| text("id")) {
            let (uri, anchor) = id.split_once('#').unwrap_or((id, ""));
            if !uri.is_empty() {
                base = Rc::from(join(&base, uri));
                self.ids.insert(Rc::clone(&base), at.clone());
            }
            if !anchor.is_empty() {
                self.anchors.insert(format!("{base}#{anchor}"), at.clone());
            }
        }
        for anchor in ["$anchor", "$dynamicAnchor"].into_iter().filter_map(text) {
            self.anchors.insert(format!("{base}#{anchor}"), at.clone());
        }
        let reference = ["$ref", "$dynamicRef", "$recursiveRef"].into_iter().find_map(text);
        if let Some(reference) = reference {
            self.references.push_back((Rc::from(at.as_str()), Rc::clone(&base), reference));
        }
        let length = at.len();
        for (keyword, value) in schema {
            let name = keyword.as_str();
            match value {
                Json::Array(items) if SCHEMA_ARRAY.contains(&name) => {
                    enter(at, name);
                    let length = at.len();
                    for (index, item) in items.iter().enumerate() {
                        enter(at, &index.to_string());
                        self.visit(item, at, &base);
                        at.truncate(length);
                    }
                }
                Json::Object(entries) if SCHEMA_MAP.contains(&name) => {
                    enter(at, name);
                    let length = at.len();
                    for (key, entry) in entries {
                        enter(at, key);
                        self.visit(entry, at, &base);
                        at.truncate(length);
                    }
                }
                Json::Object(_) if SCHEMA.contains(&name) => {
                    enter(at, name);
                    self.visit(value, at, &base);
                }
                _ => {}
            }
            at.truncate(length);
        }
    }

    /// The pointer a reference names.
    fn target(&mut self, base: &Rc<str>, reference: &'a str) -> Result<Rc<str>, DocumentError> {
        let key = (Rc::clone(base), reference);
        if let Some(target) = self.known.get(&key) {
            return Ok(Rc::clone(target));
        }
        let target: Rc<str> = self
            .resolve(base, reference)
            .map(Rc::from)
            .ok_or_else(|| DocumentError::Reference(reference.to_owned()))?;
        self.known.insert(key, Rc::clone(&target));
        Ok(target)
    }

    fn resolve(&self, base: &str, reference: &str) -> Option<String> {
        let (uri, fragment) = reference.split_once('#').unwrap_or((reference, ""));
        let uri = if uri.is_empty() { base.to_owned() } else { join(base, uri) };
        let ids = &self.ids;
        let document = ids.get(uri.as_str()).or_else(|| ids.get(uri.trim_end_matches('/')))?;
        if fragment.is_empty() {
            return Some(document.clone());
        }
        if !fragment.starts_with('/') {
            return self.anchors.get(&format!("{uri}#{fragment}")).cloned();
        }
        // A name is percent-encoded in a URI. Text that is no encoding (`100%`) is the name.
        [decode_percent(fragment), fragment.to_owned()]
            .into_iter()
            .map(|fragment| format!("{document}{fragment}"))
            .find(|pointer| self.root.pointer(pointer).is_some())
    }
}

/// Copies schemas out of a document, each definition replaced by a `$ref` to it.
struct Hoist<'a> {
    pointers: &'a Pointers,
    /// The definition each reference names, by the pointer of the schema that has it.
    targets: FxHashMap<Rc<str>, Rc<str>>,
    /// The keys met so far, for the copies to share.
    keys: FxHashMap<&'a str, Rc<str>>,
}

impl<'a> Hoist<'a> {
    /// The schema of a definition. `pointer` is where it is.
    fn definition(&mut self, schema: &'a Json, pointer: &str) -> Value {
        let Json::Object(schema) = schema else { return Value::from(schema) };
        let at = &mut pointer.to_owned();
        let mut copied = Object::with_capacity_and_hasher(schema.len(), FxBuildHasher);
        for (keyword, value) in schema {
            let name = keyword.as_str();
            let value = match value {
                _ if ["$defs", "definitions", "components", "$dynamicRef", "$recursiveRef"]
                    .contains(&name) =>
                {
                    continue;
                }
                Json::Array(items) if SCHEMA_ARRAY.contains(&name) => {
                    enter(at, name);
                    let length = at.len();
                    let mut list = Vec::with_capacity(items.len());
                    for (index, item) in items.iter().enumerate() {
                        enter(at, &index.to_string());
                        list.push(self.copy(item, at));
                        at.truncate(length);
                    }
                    Value::from(list)
                }
                Json::Object(entries) if SCHEMA_MAP.contains(&name) => {
                    enter(at, name);
                    let length = at.len();
                    let mut map = Object::with_capacity_and_hasher(entries.len(), FxBuildHasher);
                    for (key, entry) in entries {
                        enter(at, key);
                        map.insert(self.key(key), self.copy(entry, at));
                        at.truncate(length);
                    }
                    Value::from(map)
                }
                Json::Object(_) if SCHEMA.contains(&name) => {
                    enter(at, name);
                    self.copy(value, at)
                }
                value => Value::from(value),
            };
            at.truncate(pointer.len());
            copied.insert(self.key(name), value);
        }
        if let Some(target) = self.targets.get(pointer) {
            copied.insert(Rc::from("$ref"), Value::String(Rc::clone(target)));
        }
        Value::from(copied)
    }

    /// A schema inside another: a `$ref` when it is a definition.
    fn copy(&mut self, schema: &'a Json, pointer: &str) -> Value {
        let Some(pointer) = self.pointers.get(pointer) else {
            return self.definition(schema, pointer);
        };
        Value::reference(pointer)
    }

    fn key(&mut self, key: &'a str) -> Rc<str> {
        Rc::clone(self.keys.entry(key).or_insert_with(|| Rc::from(key)))
    }
}

/// Adds a key to a JSON Pointer.
fn enter(pointer: &mut String, key: &str) {
    pointer.push('/');
    if key.contains(['~', '/']) {
        pointer.push_str(&key.replace('~', "~0").replace('/', "~1"));
    } else {
        pointer.push_str(key);
    }
}

fn decode_token(token: &str) -> String {
    token.replace("~1", "/").replace("~0", "~")
}

fn decode_percent(text: &str) -> String {
    let mut bytes = Vec::with_capacity(text.len());
    let mut rest = text.bytes();
    while let Some(byte) = rest.next() {
        let mut ahead = rest.clone();
        let digit = |byte: Option<u8>| char::from(byte?).to_digit(16);
        match (byte, digit(ahead.next()), digit(ahead.next())) {
            (b'%', Some(high), Some(low)) => {
                bytes.extend(u8::try_from(high << 4 | low));
                rest = ahead;
            }
            _ => bytes.push(byte),
        }
    }
    String::from_utf8(bytes).unwrap_or_else(|_| text.to_owned())
}

/// A URI read against a base (RFC 3986, section 5.2).
fn join(base: &str, uri: &str) -> String {
    let is_absolute = uri.split_once(':').is_some_and(|(scheme, _)| {
        !scheme.is_empty()
            && scheme.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"+-.".contains(&byte))
    });
    if is_absolute || base.is_empty() {
        return uri.to_owned();
    }
    let (scheme, rest) = base.split_once("://").unwrap_or(("", base));
    let (host, path) = if scheme.is_empty() {
        ("", rest)
    } else {
        rest.split_at(rest.find('/').unwrap_or(rest.len()))
    };
    let origin = if scheme.is_empty() { String::new() } else { format!("{scheme}://{host}") };
    let (path, _) = path.split_once('?').unwrap_or((path, ""));
    if let Some(network) = uri.strip_prefix("//") {
        return format!("{scheme}://{network}");
    }
    if uri.starts_with('?') {
        return format!("{origin}{path}{uri}");
    }
    let (reference, query) = uri.split_at(uri.find('?').unwrap_or(uri.len()));
    let folder = if reference.starts_with('/') {
        ""
    } else {
        path.rsplit_once('/').map_or("", |(folder, _)| folder)
    };
    let mut parts: Vec<&str> = folder.split('/').filter(|part| !part.is_empty()).collect();
    let mut is_folder = false;
    for part in reference.trim_start_matches('/').split('/') {
        is_folder = matches!(part, "." | "..");
        match part {
            "." => {}
            ".." => drop(parts.pop()),
            part => parts.push(part),
        }
    }
    if is_folder {
        parts.push("");
    }
    let root = if scheme.is_empty() && !base.starts_with('/') { "" } else { "/" };
    format!("{origin}{root}{}{query}", parts.join("/"))
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    fn definitions(document: &Json) -> Json {
        Value::from(Document::read(document).unwrap().definitions).to_json()
    }

    #[test]
    fn reads_the_definitions_in_order() {
        assert_eq!(
            definitions(&json!({
                "$ref": "#/$defs/B",
                "$defs": { "B": { "items": { "$ref": "#/$defs/My%20Pet" } }, "My Pet": { "$ref": "#" } },
            })),
            json!({
                "": { "$ref": "/$defs/B" },
                "/$defs/B": { "items": { "$ref": "/$defs/My Pet" } },
                "/$defs/My Pet": { "$ref": "" },
            }),
        );
    }

    #[test]
    fn makes_a_definition_of_what_is_referred_to_in_place() {
        assert_eq!(
            definitions(&json!({
                "properties": {
                    "home": { "type": "object", "properties": { "zip": { "type": "string" } } },
                    "work": { "$ref": "#/properties/home" },
                    "zip": { "$ref": "#/properties/home/properties/zip" },
                },
            })),
            json!({
                "": { "properties": {
                    "home": { "$ref": "/properties/home" },
                    "work": { "$ref": "/properties/home" },
                    "zip": { "$ref": "/properties/home/properties/zip" },
                } },
                "/properties/home": {
                    "type": "object",
                    "properties": { "zip": { "$ref": "/properties/home/properties/zip" } },
                },
                "/properties/home/properties/zip": { "type": "string" },
            }),
        );
    }

    #[test]
    fn follows_anchors_and_ids() {
        for (reference, defs) in [
            ("#pet", json!({ "A": { "$anchor": "pet" } })),
            ("pet.json", json!({ "A": { "$id": "pet.json" } })),
            ("https://example.com/schemas/pet.json", json!({ "A": { "$id": "pet.json" } })),
            ("./pet.json#/$defs/B", json!({ "A": { "$id": "pet.json", "$defs": { "B": {} } } })),
        ] {
            let document = json!({ "$id": "https://example.com/schemas/root.json", "$ref": reference, "$defs": defs });
            let read = definitions(&document);
            let expected = if reference.ends_with("/B") { "/$defs/A/$defs/B" } else { "/$defs/A" };
            assert_eq!(read[""]["$ref"], expected, "{reference}");
        }
    }

    #[test]
    fn reads_a_uri_against_a_base() {
        for (base, uri, expected) in [
            ("https://example.com/a/b.json", "c.json", "https://example.com/a/c.json"),
            ("https://example.com/a/b.json", "/c.json", "https://example.com/c.json"),
            ("https://example.com/a/b/c.json", "../d.json", "https://example.com/a/d.json"),
            ("https://example.com/a/b/c.json", "x/..", "https://example.com/a/b/"),
            ("https://example.com/a/b/c.json", "./", "https://example.com/a/b/"),
            ("https://example.com/a/b.json?x", "?y", "https://example.com/a/b.json?y"),
            ("https://example.com/a/b.json", "//example.org/c.json", "https://example.org/c.json"),
            ("https://example.com", "c.json", "https://example.com/c.json"),
            ("https://example.com/a.json", "urn:example:c", "urn:example:c"),
            ("a/b.json", "c.json", "a/c.json"),
            ("", "c.json", "c.json"),
        ] {
            assert_eq!(join(base, uri), expected, "{base} {uri}");
        }
    }

    #[test]
    fn reports_a_reference_to_nothing() {
        for reference in ["#/$defs/Nope", "./other.json", "#nope", "https://example.com/x.json"] {
            let document = json!({ "properties": { "a": { "$ref": reference } } });
            assert_eq!(
                Document::read(&document).unwrap_err(),
                DocumentError::Reference(reference.to_owned()),
                "{reference}"
            );
        }
        assert_eq!(Document::read(&json!([])).unwrap_err(), DocumentError::NotASchema);
    }
}
