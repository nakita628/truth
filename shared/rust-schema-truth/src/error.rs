use std::fmt;

/// Why a document cannot be generated from.
#[derive(Clone, Debug, PartialEq, Eq)]
#[non_exhaustive]
pub enum DocumentError {
    /// The text is not JSON, or not YAML.
    Syntax(String),
    /// The document is neither an object nor a boolean, so it is no JSON Schema.
    NotASchema,
    /// A `$ref` names nothing in the document. Another file or a URL is not read.
    Reference(String),
}

impl fmt::Display for DocumentError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Syntax(message) => f.write_str(message),
            Self::NotASchema => f.write_str("a JSON Schema is an object or a boolean"),
            Self::Reference(reference) => {
                write!(f, "`$ref: {reference}` names nothing in the document")
            }
        }
    }
}

impl std::error::Error for DocumentError {}
