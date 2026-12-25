//! An ECMA-262 regular expression, which is what JSON Schema's `pattern` holds, in the words of
//! the two engines Pydantic matches with.
//!
//! A pattern goes to the Rust engine, Pydantic's own default, which has no lookaround and no
//! backreference; one that uses them goes to Python's `re`. What the engines read differently is
//! spelled out: `\d` is `[0-9]`, where Rust would take any Unicode digit (`１２３`), and `$` is the
//! end of the text, where Python would allow a newline after it.

use std::iter::Peekable;
use std::str::Chars;

use crate::python::{Expr, raw_string};

/// The classes Java, PCRE and POSIX name and the Rust engine only knows as `[:name:]`.
const POSIX_CLASSES: [&str; 13] = [
    "alnum", "alpha", "ascii", "blank", "cntrl", "digit", "graph", "lower", "print", "punct",
    "space", "upper", "xdigit",
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Engine {
    Rust,
    Python,
}

/// The pattern as the value of `Field(pattern=…)`. A compiled one is matched by Python's `re`.
pub fn constraint(pattern: &str) -> Expr {
    if needs_python(pattern) {
        compiled(pattern)
    } else {
        Expr::text(raw_string(&translate(pattern, Engine::Rust)))
    }
}

/// The pattern as `re.compile(…)`.
fn compiled(pattern: &str) -> Expr {
    let arguments = [Expr::text(raw_string(&translate(pattern, Engine::Python)))];
    let arguments = arguments.into_iter().chain(ascii_flag(pattern)).collect();
    Expr::Call(Box::new(Expr::name("re").attribute("compile")), arguments)
}

/// Whether a key matches the pattern, as `re.search(…, k)`. `None` for a pattern with a Unicode
/// property, which Python's `re` has none of.
pub fn search(pattern: &str) -> Option<Expr> {
    if !needs_python(pattern) && ["\\p{", "\\P{"].iter().any(|escape| pattern.contains(escape)) {
        return None;
    }
    let arguments = [Expr::text(raw_string(&translate(pattern, Engine::Python))), Expr::text("k")];
    let arguments = arguments.into_iter().chain(ascii_flag(pattern)).collect();
    Some(Expr::Call(Box::new(Expr::name("re").attribute("search")), arguments))
}

/// ECMA-262 reads these as ASCII whatever the text; `re` does with this flag.
fn ascii_flag(pattern: &str) -> Option<Expr> {
    ["\\d", "\\D", "\\w", "\\W", "\\b", "\\B"]
        .iter()
        .any(|escape| pattern.contains(escape))
        .then(|| Expr::name("re").attribute("ASCII"))
}

/// Whether a pattern looks around or back, which only a backtracking engine does.
fn needs_python(pattern: &str) -> bool {
    let mut characters = pattern.chars().peekable();
    let mut is_class = false;
    while let Some(character) = characters.next() {
        match character {
            '\\' => {
                let escaped = characters.next();
                if !is_class && matches!(escaped, Some('1'..='9' | 'k')) {
                    return true;
                }
            }
            '[' => is_class = true,
            ']' => is_class = false,
            '(' if !is_class && characters.peek() == Some(&'?') => {
                let group: String = characters.clone().take(3).collect();
                if ["?=", "?!", "?<=", "?<!", "?P="].iter().any(|look| group.starts_with(look)) {
                    return true;
                }
            }
            _ => {}
        }
    }
    false
}

fn translate(pattern: &str, engine: Engine) -> String {
    let mut out = String::with_capacity(pattern.len());
    let mut characters = pattern.chars().peekable();
    while let Some(character) = characters.next() {
        match character {
            '\\' => escape(&mut characters, engine, false, &mut out),
            '[' => class(&mut characters, engine, &mut out),
            '$' if engine == Engine::Python => out.push_str("\\Z"),
            '(' => {
                out.push('(');
                // `(?<name>` is `(?P<name>` in Python, and Rust reads that as well.
                let group: String = characters.clone().take(3).collect();
                if group.starts_with("?<") && !group.ends_with(['=', '!']) {
                    characters.next();
                    out.push_str("?P");
                }
            }
            // A brace that is no quantifier is the character.
            '{' if !is_quantifier(&characters) => out.push_str("\\{"),
            character => out.push(character),
        }
    }
    out
}

/// Whether what follows an opening brace makes it a quantifier: `{2}`, `{2,}`, `{2,5}`.
fn is_quantifier(rest: &Peekable<Chars<'_>>) -> bool {
    let inner: String = rest.clone().take_while(|character| *character != '}').collect();
    let is_closed = rest.clone().nth(inner.chars().count()) == Some('}');
    let is_digits = |text: &str| text.bytes().all(|byte| byte.is_ascii_digit());
    let (least, most) = inner.split_once(',').unwrap_or((&inner, ""));
    is_closed && !least.is_empty() && is_digits(least) && is_digits(most)
}

fn class(characters: &mut Peekable<Chars<'_>>, engine: Engine, out: &mut String) {
    let is_negated = characters.next_if_eq(&'^').is_some();
    // `[]` matches nothing and `[^]` anything; the other engines read the bracket as a member.
    if characters.next_if_eq(&']').is_some() {
        out.push_str(if is_negated { "[\\s\\S]" } else { "[^\\s\\S]" });
        return;
    }
    out.push_str(if is_negated { "[^" } else { "[" });
    while let Some(character) = characters.next() {
        match character {
            ']' => {
                out.push(']');
                return;
            }
            '\\' => escape(characters, engine, true, out),
            // `[:alpha:]` is no class to ECMA-262, but whoever writes one means it.
            '[' if engine == Engine::Rust && characters.peek() == Some(&':') => out.push('['),
            // A set operation to the Rust engine, and one Python warns it may become.
            '[' => out.push_str("\\["),
            '&' | '~' if characters.peek() == Some(&character) => {
                characters.next();
                out.extend(['\\', character, '\\', character]);
            }
            character => out.push(character),
        }
    }
}

fn escape(characters: &mut Peekable<Chars<'_>>, engine: Engine, is_class: bool, out: &mut String) {
    let Some(character) = characters.next() else {
        out.push_str("\\\\");
        return;
    };
    match character {
        'd' if engine == Engine::Rust => out.push_str(if is_class { "0-9" } else { "[0-9]" }),
        'w' if engine == Engine::Rust => {
            out.push_str(if is_class { "0-9A-Za-z_" } else { "[0-9A-Za-z_]" });
        }
        'D' if engine == Engine::Rust => out.push_str("[^0-9]"),
        'W' if engine == Engine::Rust => out.push_str("[^0-9A-Za-z_]"),
        'b' if is_class => out.push_str("\\x08"),
        'b' if engine == Engine::Rust => out.push_str("(?-u:\\b)"),
        'k' if characters.peek() == Some(&'<') => {
            characters.next();
            let name: String = characters.by_ref().take_while(|next| *next != '>').collect();
            out.push_str("(?P=");
            out.push_str(&name);
            out.push(')');
        }
        '0' => out.push_str("\\x00"),
        'c' => match characters.next_if(char::is_ascii_alphabetic) {
            Some(letter) => push_code(u32::from(letter) % 32, out),
            None => out.push_str("\\\\c"),
        },
        'u' => match code_point(characters) {
            Some(code) => push_code(code, out),
            None => out.push('u'),
        },
        'p' | 'P' => property(characters, character, is_class, out),
        'Z' if engine == Engine::Rust => out.push_str("\\z"),
        'z' if engine == Engine::Python => out.push_str("\\Z"),
        '/' => out.push('/'),
        character => out.extend(['\\', character]),
    }
}

/// `\p{Name}`: a Unicode property both write alike, or a class of the POSIX family.
fn property(characters: &mut Peekable<Chars<'_>>, letter: char, is_class: bool, out: &mut String) {
    if characters.next_if_eq(&'{').is_none() {
        out.extend(['\\', letter]);
        return;
    }
    let name: String = characters.by_ref().take_while(|next| *next != '}').collect();
    let class = name.to_lowercase();
    let property = if POSIX_CLASSES.contains(&class.as_str()) {
        let negation = if letter == 'P' { "^" } else { "" };
        let class = format!("[:{negation}{class}:]");
        if is_class { class } else { format!("[{class}]") }
    } else {
        format!("\\{letter}{{{name}}}")
    };
    out.push_str(&property);
}

/// The code point after `\u`: `XXXX`, a surrogate pair of them, or `{X…}`.
fn code_point(characters: &mut Peekable<Chars<'_>>) -> Option<u32> {
    let mut ahead = characters.clone();
    let code = if ahead.next_if_eq(&'{').is_some() {
        let digits: String = ahead.by_ref().take_while(|next| *next != '}').collect();
        u32::from_str_radix(&digits, 16).ok()?
    } else {
        let high = four_digits(&mut ahead)?;
        let mut pair = ahead.clone();
        let low = ((0xd800..0xdc00).contains(&high)
            && pair.next() == Some('\\')
            && pair.next() == Some('u'))
        .then(|| four_digits(&mut pair))
        .flatten()
        .filter(|low| (0xdc00..0xe000).contains(low));
        if low.is_some() {
            ahead = pair;
        }
        low.map_or(high, |low| ((high & 0x3ff) << 10 | low & 0x3ff).saturating_add(0x1_0000))
    };
    *characters = ahead;
    Some(code)
}

fn four_digits(characters: &mut Peekable<Chars<'_>>) -> Option<u32> {
    let digits: String = characters.by_ref().take(4).collect();
    (digits.len() == 4).then(|| u32::from_str_radix(&digits, 16).ok()).flatten()
}

fn push_code(code: u32, out: &mut String) {
    let escaped = match code {
        0..=0xff => format!("\\x{code:02x}"),
        0x100..=0xffff => format!("\\u{code:04x}"),
        _ => format!("\\U{code:08x}"),
    };
    out.push_str(&escaped);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn writes_a_pattern_for_the_rust_engine() {
        for (pattern, expected) in [
            ("^[a-z]+$", r#"r"^[a-z]+$""#),
            (r"^\d{3}-\d{4}$", r#"r"^[0-9]{3}-[0-9]{4}$""#),
            (r"^[\w.-]+$", r#"r"^[0-9A-Za-z_.-]+$""#),
            (r"[^\d]\D\W", r#"r"[^0-9][^0-9][^0-9A-Za-z_]""#),
            (r"\bfoo\b", r#"r"(?-u:\b)foo(?-u:\b)""#),
            (r"^\/api\/v1", r#"r"^/api/v1""#),
            (r"(?<year>\d+)", r#"r"(?P<year>[0-9]+)""#),
            ("^{id}$", r#"r"^\{id}$""#),
            ("a{,3}a{2,}a{2,3}a{2}", r#"r"a\{,3}a{2,}a{2,3}a{2}""#),
            ("[^]*[]", r#"r"[\s\S]*[^\s\S]""#),
            ("[a[&&~~]", r#"r"[a\[\&\&\~\~]""#),
            (r"\cA\0", r#"r"\x01\x00""#),
            (r"\u00e9\u3042\uD83D\uDC32\u{1F432}", r#"r"\xe9\u3042\U0001f432\U0001f432""#),
            (r"\p{Letter}[\P{Script=Greek}]", r#"r"\p{Letter}[\P{Script=Greek}]""#),
            (r"^[\p{Alnum}_-]+\P{Alnum}$", r#"r"^[[:alnum:]_-]+[[:^alnum:]]$""#),
            ("[[:alpha:]]", r#"r"[[:alpha:]]""#),
            ("say \"hi\"", r#"r'say "hi"'"#),
        ] {
            assert_eq!(constraint(pattern), Expr::text(expected), "{pattern}");
        }
    }

    #[test]
    fn hands_a_pattern_that_looks_around_to_python() {
        let compile = |arguments: Vec<Expr>| {
            Expr::Call(Box::new(Expr::name("re").attribute("compile")), arguments)
        };
        for (pattern, expected) in [
            ("^(?!admin)[a-z]+$", r#"r"^(?!admin)[a-z]+\Z""#),
            ("(?<=a)b(?<!c)", r#"r"(?<=a)b(?<!c)""#),
            (r"(a)\1", r#"r"(a)\1""#),
            (r"(?<q>['x]).*\k<q>", r#"r"(?P<q>['x]).*(?P=q)""#),
        ] {
            assert_eq!(constraint(pattern), compile(vec![Expr::text(expected)]), "{pattern}");
        }
        assert_eq!(
            constraint(r"^(?=.*\d).{8,}$"),
            compile(vec![
                Expr::text(r#"r"^(?=.*\d).{8,}\Z""#),
                Expr::name("re").attribute("ASCII")
            ])
        );
    }
}
