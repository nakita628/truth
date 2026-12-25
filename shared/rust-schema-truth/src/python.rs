//! Python source as a tree, and the printer that lays it out.
//!
//! The layout is the one `ruff format` and Black give the same code at 88 columns, so a generated
//! file does not change when the project that holds it is formatted. The printer is a small
//! Wadler-style one: a group is printed flat when it fits the line, and broken when it does not.

use std::borrow::Cow;

use crate::json::Value;

/// Text that is mostly the generator's own.
type Text = Cow<'static, str>;

/// The line length of `ruff format` and Black.
const LINE_WIDTH: usize = 88;
const INDENT: usize = 4;

/// A Python expression.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Expr {
    /// A name the module imports or declares.
    Name(Text),
    /// Source that is never broken over lines: a literal, a keyword, a string.
    Text(Text),
    /// `function(arguments)`
    Call(Box<Self>, Vec<Self>),
    /// `value[items]`
    Subscript(Box<Self>, Vec<Self>),
    /// `value.name`
    Attribute(Box<Self>, &'static str),
    /// `name=value`, in a call.
    Keyword(&'static str, Box<Self>),
    /// `a | b | c`
    Union(Vec<Self>),
    List(Vec<Self>),
    /// `{a, b}`, or a comprehension in braces.
    Set(Vec<Self>),
    Tuple(Vec<Self>),
    Dict(Vec<(Self, Self)>),
    /// `k: v for k, v in data.items() if …`: the clauses, each on a line of its own when broken.
    Comprehension(Vec<Self>),
    /// `lambda v: body`
    Lambda(Box<Self>),
    /// Expressions run together: `not`, a test, `and`, another test.
    Join(Vec<Self>),
    /// `and`, `or`, `==` or `not in` between two expressions of a `Join`, which breaks before it.
    Operator(&'static str),
    /// The expression as a string: a type that is read later than it is written.
    Quoted(Box<Self>),
}

impl Expr {
    pub fn name<T: Into<Text>>(name: T) -> Self {
        Self::Name(name.into())
    }

    pub fn text<T: Into<Text>>(text: T) -> Self {
        Self::Text(text.into())
    }

    pub fn string(value: &str) -> Self {
        Self::text(string(value))
    }

    pub fn call<T: Into<Text>>(function: T, arguments: Vec<Self>) -> Self {
        Self::Call(Box::new(Self::name(function)), arguments)
    }

    pub fn subscript<T: Into<Text>>(value: T, items: Vec<Self>) -> Self {
        Self::Subscript(Box::new(Self::name(value)), items)
    }

    pub fn attribute(self, name: &'static str) -> Self {
        Self::Attribute(Box::new(self), name)
    }

    pub fn keyword(name: &'static str, value: Self) -> Self {
        Self::Keyword(name, Box::new(value))
    }

    /// Expressions run together, or the one there is.
    pub fn join(mut parts: Vec<Self>) -> Self {
        if parts.len() == 1 { parts.swap_remove(0) } else { Self::Join(parts) }
    }

    pub fn lambda(body: Vec<Self>) -> Self {
        Self::Lambda(Box::new(Self::join(body)))
    }

    /// A JSON value as the Python literal for it.
    pub fn literal(value: &Value) -> Self {
        match value {
            Value::Null => Self::text("None"),
            Value::Bool(true) => Self::text("True"),
            Value::Bool(false) => Self::text("False"),
            Value::Number(number) => Self::text(self::number(number)),
            Value::String(text) => Self::string(text),
            Value::Array(items) => Self::List(items.iter().map(Self::literal).collect()),
            Value::Object(entries) => Self::Dict(
                entries
                    .iter()
                    .map(|(key, value)| (Self::string(key), Self::literal(value)))
                    .collect(),
            ),
        }
    }

    /// Every name the expression reads, with whether it is read when the module is loaded. The
    /// body of a lambda and a quoted type are read later.
    pub fn names<'a>(&'a self, loaded: bool, found: &mut Vec<(&'a str, bool)>) {
        match self {
            Self::Name(name) => found.push((name, loaded)),
            Self::Text(_) | Self::Operator(_) => {}
            Self::Call(value, items) | Self::Subscript(value, items) => {
                value.names(loaded, found);
                for item in items {
                    item.names(loaded, found);
                }
            }
            Self::Attribute(value, _) | Self::Keyword(_, value) => value.names(loaded, found),
            Self::Lambda(value) | Self::Quoted(value) => value.names(false, found),
            Self::Union(items)
            | Self::List(items)
            | Self::Set(items)
            | Self::Tuple(items)
            | Self::Comprehension(items)
            | Self::Join(items) => items.iter().for_each(|item| item.names(loaded, found)),
            Self::Dict(entries) => {
                for (key, value) in entries {
                    key.names(loaded, found);
                    value.names(loaded, found);
                }
            }
        }
    }

    fn doc(&self) -> Doc<'_> {
        match self {
            Self::Name(text) | Self::Text(text) => Doc::Text(text),
            Self::Call(function, arguments) => {
                Doc::Concat(vec![function.doc(), arguments_doc("(", arguments, ")")])
            }
            Self::Subscript(value, items) => {
                Doc::Concat(vec![value.doc(), arguments_doc("[", items, "]")])
            }
            Self::Attribute(value, name) => {
                Doc::Concat(vec![value.doc(), Doc::Text("."), Doc::Text(name)])
            }
            Self::Keyword(name, value) => {
                Doc::Concat(vec![Doc::Text(name), Doc::Text("="), value.doc()])
            }
            Self::Union(members) => Doc::Group(union_docs(members)),
            Self::List(items) => display_doc("[", items.iter().map(Self::doc).collect(), "]"),
            Self::Set(items) => display_doc("{", items.iter().map(Self::doc).collect(), "}"),
            Self::Tuple(items) => match items.as_slice() {
                [item] => Doc::Concat(vec![Doc::Text("("), item.doc(), Doc::Text(",)")]),
                items => display_doc("(", items.iter().map(Self::doc).collect(), ")"),
            },
            Self::Dict(entries) => {
                let entries = entries
                    .iter()
                    .map(|(key, value)| Doc::Concat(vec![key.doc(), Doc::Text(": "), value.doc()]));
                display_doc("{", entries.collect(), "}")
            }
            Self::Comprehension(clauses) => {
                let mut docs = Vec::with_capacity(clauses.len().saturating_mul(2));
                for (index, clause) in clauses.iter().enumerate() {
                    docs.extend((index > 0).then_some(Doc::Line));
                    docs.push(clause.doc());
                }
                Doc::Group(docs)
            }
            Self::Lambda(body) => {
                let in_parentheses = parenthesized_doc(body.doc());
                let body = if matches!(**body, Self::Call(..)) {
                    // A call breaks between its own parentheses, where the line has room for them.
                    Doc::Either(Box::new([body.doc(), in_parentheses]))
                } else {
                    in_parentheses
                };
                Doc::Concat(vec![Doc::Text("lambda v: "), body])
            }
            Self::Join(parts) => Doc::Group(parts.iter().map(Self::doc).collect()),
            Self::Operator(word) => Doc::Concat(vec![Doc::Line, Doc::Text(word), Doc::Text(" ")]),
            Self::Quoted(value) => Doc::String(string(&value.flat())),
        }
    }

    /// The expression on one line, however long.
    pub fn write_flat(&self, out: &mut String) {
        let list = |open: &str, items: &[Self], sign: &str, close: &str, out: &mut String| {
            out.push_str(open);
            for (index, item) in items.iter().enumerate() {
                out.push_str(if index > 0 { sign } else { "" });
                item.write_flat(out);
            }
            out.push_str(close);
        };
        match self {
            Self::Name(text) | Self::Text(text) => out.push_str(text),
            Self::Call(function, arguments) => {
                function.write_flat(out);
                list("(", arguments, ", ", ")", out);
            }
            Self::Subscript(value, items) => {
                value.write_flat(out);
                list("[", items, ", ", "]", out);
            }
            Self::Attribute(value, name) => {
                value.write_flat(out);
                out.push('.');
                out.push_str(name);
            }
            Self::Keyword(name, value) => {
                out.push_str(name);
                out.push('=');
                value.write_flat(out);
            }
            Self::Union(members) => list("", members, " | ", "", out),
            Self::List(items) => list("[", items, ", ", "]", out),
            Self::Set(items) => list("{", items, ", ", "}", out),
            Self::Tuple(items) => {
                list("(", items, ", ", if items.len() == 1 { ",)" } else { ")" }, out);
            }
            Self::Dict(entries) => {
                out.push('{');
                for (index, (key, value)) in entries.iter().enumerate() {
                    out.push_str(if index > 0 { ", " } else { "" });
                    key.write_flat(out);
                    out.push_str(": ");
                    value.write_flat(out);
                }
                out.push('}');
            }
            Self::Comprehension(clauses) => list("", clauses, " ", "", out),
            Self::Lambda(body) => {
                out.push_str("lambda v: ");
                body.write_flat(out);
            }
            Self::Join(parts) => list("", parts, "", "", out),
            Self::Operator(word) => {
                out.push(' ');
                out.push_str(word);
                out.push(' ');
            }
            Self::Quoted(value) => out.push_str(&string(&value.flat())),
        }
    }

    /// The expression where a statement holds it, outside any bracket: one that breaks at an
    /// operator is put in parentheses to be broken.
    fn statement_doc(&self) -> Doc<'_> {
        let has_operator = match self {
            Self::Union(_) => true,
            Self::Join(parts) => parts.iter().any(|part| matches!(part, Self::Operator(_))),
            _ => false,
        };
        if has_operator { parenthesized_doc(self.doc()) } else { self.doc() }
    }

    /// Whether the expression has no place to break at.
    fn is_whole(&self) -> bool {
        match self {
            Self::Name(_) | Self::Text(_) | Self::Quoted(_) => true,
            Self::Attribute(value, _) => value.is_whole(),
            _ => false,
        }
    }

    fn flat(&self) -> String {
        let mut text = String::new();
        self.write_flat(&mut text);
        text
    }
}

/// A Python statement.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Statement {
    /// `target: annotation = value`
    Assign {
        target: String,
        annotation: Option<Expr>,
        value: Option<Expr>,
    },
    Class {
        name: String,
        bases: Vec<Expr>,
        doc: Option<String>,
        body: Vec<Self>,
    },
    /// The `mode="before"` validator that holds a model's input to what its fields cannot say.
    Validator {
        name: String,
        body: Vec<Self>,
    },
    /// The same for a type that is no model, as a function of the module.
    Function {
        name: String,
        body: Vec<Self>,
    },
    If {
        test: Expr,
        then: Vec<Self>,
        otherwise: Vec<Self>,
    },
    Expr(Expr),
    Return(Expr),
}

impl Statement {
    /// Writes the statement at an indentation, ending in a newline.
    pub fn write(&self, indent: usize, out: &mut String) {
        let inner = indent.saturating_add(INDENT);
        if self.write_flat(indent, out) {
            return;
        }
        match self {
            Self::Assign { target, annotation, value } => {
                let mut head = vec![Doc::Text(target)];
                let (sign, last) = match (annotation, value) {
                    (Some(annotation), Some(value)) => {
                        head.extend([Doc::Text(": "), annotation.statement_doc()]);
                        (" = ", value)
                    }
                    (Some(annotation), None) => (": ", annotation),
                    (None, Some(value)) => (" = ", value),
                    (None, None) => return write_line(&Doc::Concat(head), indent, out),
                };
                let head = Doc::Concat(head);
                let last_doc = last.statement_doc();
                let fits_with = |signs: &[Doc<'_>], rest: &[(&Doc<'_>, usize, bool)]| {
                    let line = [std::slice::from_ref(&head), signs].concat();
                    fits(&line, rest, LINE_WIDTH.saturating_sub(indent))
                };
                // What comes last is put in parentheses when the line has room for them but none
                // for its first part. After an annotation that could be broken instead it always
                // is, and otherwise only when that makes every line fit.
                if !fits_with(&[Doc::Text(sign)], &[(&last_doc, indent, true)])
                    && fits_with(&[Doc::Text(sign), Doc::Text("(")], &[])
                {
                    let mut line = String::new();
                    flatten(&head, &mut line);
                    let docs = Doc::Concat(vec![
                        Doc::String(line),
                        Doc::Text(sign),
                        Doc::Text("("),
                        Doc::Indent(vec![Doc::Soft, last.doc()]),
                        Doc::Soft,
                        Doc::Text(")"),
                    ]);
                    let mut text = String::new();
                    write_line(&docs, indent, &mut text);
                    let has_choice = value.is_some()
                        && annotation.as_ref().is_some_and(|annotation| !annotation.is_whole());
                    if has_choice || text.lines().all(|line| width(line) <= LINE_WIDTH) {
                        out.push_str(&text);
                        return;
                    }
                }
                write_line(&Doc::Concat(vec![head, Doc::Text(sign), last_doc]), indent, out);
            }
            Self::Class { name, bases, doc, body } => {
                let bases = arguments_doc("(", bases, ")");
                let head = vec![Doc::Text("class "), Doc::Text(name), bases, Doc::Text(":")];
                write_line(&Doc::Concat(head), indent, out);
                if let Some(doc) = doc {
                    write_docstring(doc, inner, out);
                    if !body.is_empty() {
                        out.push('\n');
                    }
                } else if body.is_empty() {
                    write_line(&Doc::Text("pass"), inner, out);
                }
                write_body(body, inner, out);
            }
            Self::Validator { name, body } => {
                for line in ["@model_validator(mode=\"before\")", "@classmethod"] {
                    write_line(&Doc::Text(line), indent, out);
                }
                let parameters = vec![Doc::Text("cls"), Doc::Text("data: Any")];
                write_line(&function_doc(name, parameters), indent, out);
                write_body(body, inner, out);
            }
            Self::Function { name, body } => {
                write_line(&function_doc(name, vec![Doc::Text("data: Any")]), indent, out);
                write_body(body, inner, out);
            }
            Self::If { test, then, otherwise } => {
                let head = vec![Doc::Text("if "), test.statement_doc(), Doc::Text(":")];
                write_line(&Doc::Concat(head), indent, out);
                write_body(then, inner, out);
                if !otherwise.is_empty() {
                    write_line(&Doc::Text("else:"), indent, out);
                    write_body(otherwise, inner, out);
                }
            }
            Self::Expr(value) => write_line(&value.doc(), indent, out),
            Self::Return(value) => {
                write_line(&Doc::Concat(vec![Doc::Text("return "), value.doc()]), indent, out);
            }
        }
    }

    /// Writes a statement that is one line when the line has room for it, as most do. Nothing is
    /// laid out for it then.
    fn write_flat(&self, indent: usize, out: &mut String) -> bool {
        let start = out.len();
        pad(indent, out);
        match self {
            Self::Assign { target, annotation, value } => {
                out.push_str(target);
                for (sign, part) in [(": ", annotation), (" = ", value)] {
                    if let Some(part) = part {
                        out.push_str(sign);
                        part.write_flat(out);
                    }
                }
            }
            Self::Expr(value) => value.write_flat(out),
            Self::Return(value) => {
                out.push_str("return ");
                value.write_flat(out);
            }
            _ => {}
        }
        let line = out.get(start..).unwrap_or_default();
        let has_room = line.len() > indent && width(line) <= LINE_WIDTH;
        if has_room {
            out.push('\n');
        } else {
            out.truncate(start);
        }
        has_room
    }
}

/// The statements of a block, with a blank line where the formatter puts one: after the
/// configuration of a model, and before a method.
fn write_body(body: &[Statement], indent: usize, out: &mut String) {
    let mut previous = None;
    for statement in body {
        let is_config =
            |statement: &Statement| matches!(statement, Statement::Assign { annotation: None, .. });
        if previous.is_some_and(|previous| {
            is_config(previous) || matches!(statement, Statement::Validator { .. })
        }) {
            out.push('\n');
        }
        statement.write(indent, out);
        previous = Some(statement);
    }
}

fn write_docstring(doc: &str, indent: usize, out: &mut String) {
    // A backslash or a quote run that would end the string early is escaped; the rest of the
    // text is the document's, line for line.
    let text = escape(doc.trim(), '\0').replace("\"\"\"", "\\\"\\\"\\\"");
    let (first, rest) = text.split_once('\n').unwrap_or((&text, ""));
    pad(indent, out);
    out.push_str("\"\"\"");
    out.push_str(if first.starts_with('"') { " " } else { "" });
    out.push_str(first.trim_end());
    // The lines after the first start at the margin, however far in the text has them.
    let lines: Vec<&str> = rest.lines().map(str::trim_end).collect();
    let depth = |line: &&str| line.bytes().take_while(|byte| *byte == b' ').count();
    let depth = lines.iter().filter(|line| !line.is_empty()).map(depth).min().unwrap_or(0);
    for line in &lines {
        out.push('\n');
        if let Some(line) = line.get(depth..).filter(|line| !line.is_empty()) {
            pad(indent, out);
            out.push_str(line);
        }
    }
    if !lines.is_empty() {
        out.push('\n');
        pad(indent, out);
    } else if first.ends_with('"') {
        out.push(' ');
    }
    out.push_str("\"\"\"\n");
}

/// A string as a Python literal: double quotes, unless single quotes save an escape.
pub fn string(value: &str) -> String {
    let quote = quote_for(value);
    format!("{quote}{}{quote}", escape(value, quote))
}

/// A regular expression as a raw string, or as an ordinary one when a raw one cannot hold it.
pub fn raw_string(value: &str) -> String {
    let quote = quote_for(value);
    let is_raw =
        !value.contains(quote) && !value.ends_with('\\') && !value.chars().any(char::is_control);
    // Without a backslash the raw prefix says nothing, but a pattern is written with one all the
    // same: it is how a reader tells a pattern from a text.
    if is_raw { format!("r{quote}{value}{quote}") } else { string(value) }
}

fn quote_for(value: &str) -> char {
    if value.matches('"').count() > value.matches('\'').count() { '\'' } else { '"' }
}

fn escape(value: &str, quote: char) -> String {
    let mut text = String::with_capacity(value.len());
    for character in value.chars() {
        match character {
            '\\' => text.push_str("\\\\"),
            '\n' if quote != '\0' => text.push_str("\\n"),
            '\n' => text.push('\n'),
            '\r' => text.push_str("\\r"),
            '\t' => text.push_str("\\t"),
            character if character == quote => {
                text.push('\\');
                text.push(character);
            }
            // The separators end a line for `str.splitlines`, and a bidirectional or zero-width
            // mark is invisible in an editor: each is written as the escape it is.
            character if character.is_control() || is_invisible(character) => {
                let code = u32::from(character);
                let escaped =
                    if code < 0x100 { format!("\\x{code:02x}") } else { format!("\\u{code:04x}") };
                text.push_str(&escaped);
            }
            character => text.push(character),
        }
    }
    text
}

const fn is_invisible(character: char) -> bool {
    matches!(character, '\u{200b}'..='\u{200f}' | '\u{2028}'..='\u{202e}' | '\u{2060}'..='\u{2069}' | '\u{feff}')
}

/// A JSON number as Python writes it: `1E+5` is `1e5`.
fn number(text: &str) -> String {
    let text = text.to_ascii_lowercase();
    match text.split_once('e') {
        Some((mantissa, exponent)) => {
            format!("{mantissa}e{}", exponent.strip_prefix('+').unwrap_or(exponent))
        }
        None => text,
    }
}

/// What the printer lays out.
#[derive(Clone, Debug)]
enum Doc<'a> {
    Text(&'a str),
    String(String),
    /// A space, or a line break in a broken group.
    Line,
    /// Nothing, or a line break in a broken group.
    Soft,
    /// Text only a broken group has: the trailing comma, the parentheses.
    Broken(&'static str),
    Indent(Vec<Self>),
    Group(Vec<Self>),
    Concat(Vec<Self>),
    /// The first, when the line has room for it up to where it can break, and the second when not.
    Either(Box<[Self; 2]>),
}

/// The arguments of a call or a subscript: on the line, or on one indented line of their own, or
/// one to a line with a trailing comma.
fn arguments_doc<'a>(open: &'a str, arguments: &'a [Expr], close: &'a str) -> Doc<'a> {
    if arguments.is_empty() {
        return Doc::Concat(vec![Doc::Text(open), Doc::Text(close)]);
    }
    let inner = Doc::Group(separated(arguments.iter().map(Expr::doc).collect()));
    Doc::Group(vec![
        Doc::Text(open),
        Doc::Indent(vec![Doc::Soft, inner]),
        Doc::Soft,
        Doc::Text(close),
    ])
}

/// The head of a function that reads a value and returns it.
fn function_doc<'a>(name: &'a str, parameters: Vec<Doc<'a>>) -> Doc<'a> {
    // A parameter by itself on a line has a trailing comma, which an argument does not.
    let comma = (parameters.len() == 1).then_some(Doc::Broken(","));
    let mut inner = vec![Doc::Soft, Doc::Group(separated(parameters))];
    inner.extend(comma);
    let parameters = vec![Doc::Text("("), Doc::Indent(inner), Doc::Soft];
    Doc::Concat(vec![
        Doc::Text("def "),
        Doc::Text(name),
        Doc::Group(parameters),
        Doc::Text(") -> Any:"),
    ])
}

/// The items of a list, a set, a tuple or a dict: on the line, or one to a line.
fn display_doc<'a>(open: &'a str, items: Vec<Doc<'a>>, close: &'a str) -> Doc<'a> {
    if items.is_empty() {
        return Doc::Concat(vec![Doc::Text(open), Doc::Text(close)]);
    }
    let mut inner = vec![Doc::Soft];
    inner.extend(separated(items));
    Doc::Group(vec![Doc::Text(open), Doc::Indent(inner), Doc::Soft, Doc::Text(close)])
}

fn separated(items: Vec<Doc<'_>>) -> Vec<Doc<'_>> {
    let has_several = items.len() > 1;
    let mut docs = Vec::with_capacity(items.len().saturating_mul(3));
    for (index, item) in items.into_iter().enumerate() {
        if index > 0 {
            docs.extend([Doc::Text(","), Doc::Line]);
        }
        docs.push(item);
    }
    if has_several {
        docs.push(Doc::Broken(","));
    }
    docs
}

fn union_docs(members: &[Expr]) -> Vec<Doc<'_>> {
    let mut docs = Vec::with_capacity(members.len().saturating_mul(3));
    for (index, member) in members.iter().enumerate() {
        if index > 0 {
            docs.extend([Doc::Line, Doc::Text("| ")]);
        }
        docs.push(member.doc());
    }
    docs
}

fn parenthesized_doc(inner: Doc<'_>) -> Doc<'_> {
    Doc::Group(vec![
        Doc::Broken("("),
        Doc::Indent(vec![Doc::Soft, inner]),
        Doc::Soft,
        Doc::Broken(")"),
    ])
}

fn pad(indent: usize, out: &mut String) {
    out.extend(std::iter::repeat_n(' ', indent));
}

fn write_line(doc: &Doc<'_>, indent: usize, out: &mut String) {
    pad(indent, out);
    let mut column = indent;
    // What is left to print, last first: a document, the indentation it is at, and whether the
    // group it is in is broken.
    let mut rest = vec![(doc, indent, true)];
    while let Some((doc, indent, is_broken)) = rest.pop() {
        match doc {
            Doc::Text(text) => {
                out.push_str(text);
                column = column.saturating_add(width(text));
            }
            Doc::String(text) => {
                out.push_str(text);
                column = column.saturating_add(width(text));
            }
            Doc::Broken(text) if is_broken => {
                out.push_str(text);
                column = column.saturating_add(text.len());
            }
            Doc::Line | Doc::Soft if is_broken => {
                out.push('\n');
                pad(indent, out);
                column = indent;
            }
            Doc::Line => {
                out.push(' ');
                column = column.saturating_add(1);
            }
            Doc::Soft | Doc::Broken(_) => {}
            Doc::Indent(docs) => {
                let inner = indent.saturating_add(INDENT);
                rest.extend(docs.iter().rev().map(|doc| (doc, inner, is_broken)));
            }
            Doc::Concat(docs) => {
                rest.extend(docs.iter().rev().map(|doc| (doc, indent, is_broken)));
            }
            Doc::Group(docs) => {
                let is_broken = !fits(docs, &rest, LINE_WIDTH.saturating_sub(column));
                rest.extend(docs.iter().rev().map(|doc| (doc, indent, is_broken)));
            }
            Doc::Either(docs) => {
                let [first, second] = &**docs;
                rest.push((first, indent, is_broken));
                if !fits(&[], &rest, LINE_WIDTH.saturating_sub(column)) {
                    rest.pop();
                    rest.push((second, indent, is_broken));
                }
            }
        }
    }
    out.push('\n');
}

/// Whether a group fits what is left of the line when it is printed flat, with everything after it
/// up to the next place the line can break.
fn fits(group: &[Doc<'_>], rest: &[(&Doc<'_>, usize, bool)], mut left: usize) -> bool {
    let mut next: Vec<(&Doc<'_>, bool)> = group.iter().rev().map(|doc| (doc, false)).collect();
    let mut rest = rest.iter().rev().map(|(doc, _, is_broken)| (*doc, *is_broken));
    while let Some((doc, is_broken)) = next.pop().or_else(|| rest.next()) {
        let taken = match doc {
            Doc::Text(text) => width(text),
            Doc::String(text) => width(text),
            Doc::Broken(text) if is_broken => text.len(),
            Doc::Line | Doc::Soft if is_broken => return true,
            Doc::Line => 1,
            Doc::Soft | Doc::Broken(_) => 0,
            Doc::Indent(docs) | Doc::Concat(docs) | Doc::Group(docs) => {
                next.extend(docs.iter().rev().map(|doc| (doc, is_broken)));
                0
            }
            Doc::Either(docs) => {
                let [first, _] = &**docs;
                next.push((first, is_broken));
                0
            }
        };
        match left.checked_sub(taken) {
            Some(remaining) => left = remaining,
            None => return false,
        }
    }
    true
}

fn flatten(doc: &Doc<'_>, out: &mut String) {
    match doc {
        Doc::Text(text) => out.push_str(text),
        Doc::String(text) => out.push_str(text),
        Doc::Line => out.push(' '),
        Doc::Soft | Doc::Broken(_) => {}
        Doc::Indent(docs) | Doc::Group(docs) | Doc::Concat(docs) => {
            for doc in docs {
                flatten(doc, out);
            }
        }
        Doc::Either(docs) => {
            let [first, _] = &**docs;
            flatten(first, out);
        }
    }
}

/// The columns a text takes: a fullwidth character takes two, as the formatters count it.
fn width(text: &str) -> usize {
    if text.is_ascii() {
        return text.len();
    }
    text.chars().map(|character| if is_wide(character) { 2 } else { 1 }).sum()
}

const fn is_wide(character: char) -> bool {
    matches!(
        character,
        '\u{1100}'..='\u{115f}'
            | '\u{2e80}'..='\u{303e}'
            | '\u{3041}'..='\u{a4cf}'
            | '\u{ac00}'..='\u{d7a3}'
            | '\u{f900}'..='\u{faff}'
            | '\u{fe30}'..='\u{fe6f}'
            | '\u{ff00}'..='\u{ff60}'
            | '\u{ffe0}'..='\u{ffe6}'
            | '\u{1f300}'..='\u{1faff}'
            | '\u{20000}'..='\u{3fffd}'
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    fn written(statement: &Statement) -> String {
        let mut source = String::new();
        statement.write(0, &mut source);
        source
    }

    fn assign(target: &str, value: Expr) -> Statement {
        Statement::Assign { target: target.to_owned(), annotation: None, value: Some(value) }
    }

    #[test]
    fn writes_a_string_with_the_fewest_escapes() {
        for (text, expected) in [
            ("a", r#""a""#),
            ("it's", r#""it's""#),
            (r#"say "hi""#, r#"'say "hi"'"#),
            (r#"it's "it""#, r#"'it\'s "it"'"#),
            ("a\\b\n\t", r#""a\\b\n\t""#),
            ("\u{0}\u{7f}\u{2028}\u{feff}", r#""\x00\x7f\u2028\ufeff""#),
            ("火", r#""火""#),
        ] {
            assert_eq!(string(text), expected, "{text}");
        }
        for (pattern, expected) in [
            (r"^\d+$", r#"r"^\d+$""#),
            (r#"^"\w"#, r#"r'^"\w'"#),
            // A raw string cannot end in a backslash, nor hold both quotes.
            ("a\\", r#""a\\""#),
            (r#"['"]"#, r#""['\"]""#),
        ] {
            assert_eq!(raw_string(pattern), expected, "{pattern}");
        }
    }

    #[test]
    fn breaks_a_line_at_88_columns() {
        let name = |length: usize| Expr::name("x".repeat(length));
        for (statement, expected) in [
            // The line that is exactly full stays.
            (assign("a", name(84)), format!("a = {}\n", "x".repeat(84))),
            (
                assign("a", Expr::call("f", vec![name(83)])),
                format!("a = f(\n    {}\n)\n", "x".repeat(83)),
            ),
            // The arguments go on one line of their own, or one to a line.
            (
                assign("a", Expr::call("f", vec![name(40), name(41)])),
                format!("a = f(\n    {}, {}\n)\n", "x".repeat(40), "x".repeat(41)),
            ),
            (
                assign("a", Expr::call("f", vec![name(42), name(42)])),
                format!("a = f(\n    {},\n    {},\n)\n", "x".repeat(42), "x".repeat(42)),
            ),
            (
                assign("a", Expr::Union(vec![name(42), name(42)])),
                format!("a = (\n    {}\n    | {}\n)\n", "x".repeat(42), "x".repeat(42)),
            ),
            // A fullwidth character takes two columns.
            (
                assign("a", Expr::List(vec![Expr::string(&"火".repeat(41))])),
                format!("a = [\n    \"{}\"\n]\n", "火".repeat(41)),
            ),
        ] {
            assert_eq!(written(&statement), expected);
        }
    }

    #[test]
    fn writes_a_docstring() {
        for (doc, expected) in [
            ("One line.", "\"\"\"One line.\"\"\""),
            ("Ends in a \"quote\"", "\"\"\"Ends in a \"quote\" \"\"\""),
            ("Three \"\"\" quotes and a \\", "\"\"\"Three \\\"\\\"\\\" quotes and a \\\\\"\"\""),
            ("First.\n\n  Rest.  \n", "\"\"\"First.\n\n    Rest.\n    \"\"\""),
        ] {
            let class = Statement::Class {
                name: "A".to_owned(),
                bases: vec![Expr::name("B")],
                doc: Some(doc.to_owned()),
                body: Vec::new(),
            };
            assert_eq!(written(&class), format!("class A(B):\n    {expected}\n"), "{doc}");
        }
    }

    #[test]
    fn writes_a_json_value() {
        let value = serde_json::json!({ "a": [1, 1.50, null, true], "b": {} });
        assert_eq!(
            written(&assign("a", Expr::literal(&Value::from(&value)))),
            "a = {\"a\": [1, 1.5, None, True], \"b\": {}}\n",
        );
        for (text, expected) in [("1E+5", "1e5"), ("1e-7", "1e-7"), ("10", "10")] {
            assert_eq!(number(text), expected);
        }
    }
}
