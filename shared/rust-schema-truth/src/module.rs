//! A Python module: what it imports, and what it declares, in an order that loads.

use std::collections::{BTreeMap, BTreeSet};
use std::rc::Rc;

use rustc_hash::{FxHashMap, FxHashSet};

use crate::name::{is_keyword, snake_case};
use crate::python::{Expr, Statement};

const STANDARD_LIBRARY: [&str; 3] = ["ipaddress", "typing", "uuid"];

/// The module a name of a generated file is imported from. `import datetime as dt`, `import re`
/// and the built-in names have none, but nothing in the file may be called by them either.
fn module_of(name: &str) -> Option<&'static str> {
    Some(match name {
        "Annotated" | "Any" | "Literal" => "typing",
        "AnyUrl" | "AwareDatetime" | "Base64Bytes" | "BaseModel" | "BeforeValidator"
        | "ConfigDict" | "EmailStr" | "Field" | "MISSING" | "StrictBool" | "StrictFloat"
        | "StrictInt" | "TypeAdapter" | "model_validator" => "pydantic",
        "IPv4Address" | "IPv6Address" => "ipaddress",
        "Not" | "Predicate" => "annotated_types",
        "TypeAliasType" => "typing_extensions",
        "UUID" => "uuid",
        "Ellipsis" | "Exception" | "NotImplemented" | "ValueError" | "dt" | "re" => "",
        _ => return None,
    })
}

#[derive(Clone, Debug)]
struct Item {
    name: String,
    statement: Statement,
    /// Whether loading the item reads the types it names whole, down to what they hold: a
    /// `TypeAdapter` builds its validator at once.
    is_adapter: bool,
}

#[derive(Debug, Default)]
pub struct Module {
    items: Vec<Item>,
    taken: FxHashSet<String>,
    /// The properties of the document that are spelled like a class. A nested model is not named
    /// after one: inside a model, a field hides the class of the same name.
    properties: FxHashSet<Rc<str>>,
    /// The built-in types the annotations of the module read.
    builtins: Vec<&'static str>,
}

impl Module {
    pub fn new(properties: FxHashSet<Rc<str>>, builtins: Vec<&'static str>) -> Self {
        Self { properties, builtins, ..Self::default() }
    }

    /// Takes a class name, numbered when another declaration has it.
    pub fn declare(&mut self, name: &str) -> String {
        self.take(name, false)
    }

    /// Takes a class name for a model that has none in the document.
    pub fn declare_nested(&mut self, name: &str) -> String {
        self.take(name, true)
    }

    fn take(&mut self, name: &str, is_nested: bool) -> String {
        let is_python = is_keyword(name) || module_of(name).is_some();
        let mut candidate = if is_python { format!("{name}_") } else { name.to_owned() };
        let mut number = 2_usize;
        while self.taken.contains(&candidate)
            || (is_nested && self.properties.contains(candidate.as_str()))
        {
            candidate = format!("{name}{number}");
            number = number.saturating_add(1);
        }
        self.taken.insert(candidate.clone());
        candidate
    }

    /// Whether a field of this name would hide a name an annotation reads.
    pub fn is_taken(&self, name: &str) -> bool {
        self.taken.contains(name) || module_of(name).is_some() || self.builtins.contains(&name)
    }

    pub fn push(&mut self, name: String, statement: Statement) {
        self.items.push(Item { name, statement, is_adapter: false });
    }

    /// Declares a private function that checks a value, and names it.
    pub fn function(&mut self, name: &str, body: Vec<Statement>) -> Expr {
        let name = self.take(&format!("_check_{}", snake_case(name)), false);
        self.push(name.clone(), Statement::Function { name: name.clone(), body });
        Expr::name(name)
    }

    /// Declares a private constant that builds validators, and names it.
    pub fn constant(&mut self, prefix: &str, name: &str, value: Expr) -> Expr {
        let name = self.take(&format!("_{prefix}{}", snake_case(name)), false);
        let statement =
            Statement::Assign { target: name.clone(), annotation: None, value: Some(value) };
        self.items.push(Item { name: name.clone(), statement, is_adapter: true });
        Expr::name(name)
    }

    /// The module as source.
    pub fn write(self) -> String {
        let items = in_order(self.items);
        let mut body = String::new();
        let mut previous: Option<&Item> = None;
        for item in &items {
            let is_block = |item: &Item| {
                matches!(item.statement, Statement::Class { .. } | Statement::Function { .. })
            };
            // Adapters stand together. Everything else is a line apart, and a block two.
            let is_apart = is_block(item) || previous.is_some_and(is_block);
            let is_beside = item.is_adapter && previous.is_some_and(|previous| previous.is_adapter);
            body.push_str(if is_apart {
                "\n\n"
            } else if is_beside {
                ""
            } else {
                "\n"
            });
            item.statement.write(0, &mut body);
            previous = Some(item);
        }
        let mut source = imports(&items);
        source.push_str(&body);
        source.trim_start_matches('\n').to_owned()
    }
}

/// The import lines, as `ruff check --select I` sorts them.
fn imports(items: &[Item]) -> String {
    let mut names = Vec::new();
    for item in items {
        reads(&item.statement, true, &mut names);
    }
    let mut modules: BTreeMap<&str, Vec<&str>> = BTreeMap::new();
    let mut plain = Vec::new();
    for (name, _) in &names {
        match (module_of(name), *name) {
            (Some(""), "dt") => plain.push("import datetime as dt\n"),
            (Some(""), "re") => plain.push("import re\n"),
            (Some("") | None, _) => {}
            (Some(module), name) => modules.entry(module).or_default().push(name),
        }
    }
    plain.sort_unstable();
    plain.dedup();
    let mut standard = plain.concat();
    let mut packages = String::new();
    for (module, mut names) in modules {
        // Constants first, then classes, then functions.
        names.sort_unstable_by_key(|name| {
            let is_constant = !name.contains(|character: char| character.is_lowercase());
            let is_function = name.starts_with(char::is_lowercase);
            (!is_constant, is_function, *name)
        });
        names.dedup();
        let is_standard = STANDARD_LIBRARY.contains(&module);
        let lines = if is_standard { &mut standard } else { &mut packages };
        let line = format!("from {module} import {}", names.join(", "));
        let line = if line.len() <= 88 {
            line
        } else {
            format!("from {module} import (\n    {},\n)", names.join(",\n    "))
        };
        lines.push_str(&line);
        lines.push('\n');
    }
    let later =
        needs_later_annotations(items).then(|| "from __future__ import annotations\n".to_owned());
    let sections: Vec<String> = later
        .into_iter()
        .chain([standard, packages])
        .filter(|section| !section.is_empty())
        .collect();
    sections.join("\n")
}

/// Whether a model's annotation reads a class that is declared after it, or the model itself.
fn needs_later_annotations(items: &[Item]) -> bool {
    let places: FxHashMap<&str, usize> =
        items.iter().enumerate().map(|(place, item)| (item.name.as_str(), place)).collect();
    items.iter().enumerate().any(|(place, item)| {
        let mut names = Vec::new();
        if let Statement::Class { body, .. } = &item.statement {
            for statement in body {
                reads(statement, true, &mut names);
            }
        }
        names.iter().any(|(name, is_loaded)| {
            *is_loaded && places.get(name).is_some_and(|other| *other >= place)
        })
    })
}

/// The names a statement reads, with whether it reads them when the module is loaded.
fn reads<'a>(statement: &'a Statement, is_loaded: bool, found: &mut Vec<(&'a str, bool)>) {
    match statement {
        Statement::Assign { annotation, value, .. } => {
            annotation.iter().chain(value).for_each(|value| value.names(is_loaded, found));
        }
        Statement::Class { bases, body, .. } => {
            for base in bases {
                base.names(is_loaded, found);
            }
            for statement in body {
                reads(statement, is_loaded, found);
            }
        }
        Statement::Validator { body, .. } => {
            found.extend([("Any", is_loaded), ("model_validator", is_loaded)]);
            for statement in body {
                reads(statement, false, found);
            }
        }
        Statement::Function { body, .. } => {
            found.push(("Any", is_loaded));
            for statement in body {
                reads(statement, false, found);
            }
        }
        Statement::If { test, then, otherwise } => {
            test.names(is_loaded, found);
            then.iter().chain(otherwise).for_each(|statement| reads(statement, is_loaded, found));
        }
        Statement::Expr(value) | Statement::Return(value) => value.names(is_loaded, found),
    }
}

/// The items so that each comes after what loading it reads. The annotations of a model are read
/// after the module is loaded when one of them needs it (`from __future__ import annotations`),
/// and an alias that reaches itself becomes a `TypeAliasType`, which holds its type as a string.
fn in_order(items: Vec<Item>) -> Vec<Item> {
    let needed = needs(&items);
    // How many items each one still waits for, and which ones wait for it.
    let mut missing: Vec<usize> = needed.iter().map(FxHashSet::len).collect();
    let mut waiting: FxHashMap<usize, Vec<usize>> = FxHashMap::default();
    for (place, needed) in needed.into_iter().enumerate() {
        for other in needed {
            waiting.entry(other).or_default().push(place);
        }
    }
    let mut left: BTreeMap<usize, Item> = items.into_iter().enumerate().collect();
    let mut ready: BTreeSet<usize> =
        left.keys().copied().filter(|place| missing.get(*place) == Some(&0)).collect();
    let mut ordered = Vec::with_capacity(left.len());
    while let Some((first, _)) = left.first_key_value() {
        let next = ready.pop_first();
        let place = next.unwrap_or_else(|| {
            let is_alias = |item: &Item| {
                !item.is_adapter && matches!(item.statement, Statement::Assign { .. })
            };
            left.iter().find(|(_, item)| is_alias(item)).map_or(*first, |(place, _)| *place)
        });
        let Some(mut item) = left.remove(&place) else { continue };
        if let (None, false, Statement::Assign { target, value: Some(value), .. }) =
            (next, item.is_adapter, &mut item.statement)
        {
            let quoted = Expr::Quoted(Box::new(value.clone()));
            *value = Expr::call("TypeAliasType", vec![Expr::string(target), quoted]);
        }
        ordered.push(item);
        for other in waiting.remove(&place).unwrap_or_default() {
            if let Some(missing) = missing.get_mut(other) {
                *missing = missing.saturating_sub(1);
                if *missing == 0 && left.contains_key(&other) {
                    ready.insert(other);
                }
            }
        }
    }
    ordered
}

/// The places of the items that have to come before each item.
fn needs(items: &[Item]) -> Vec<FxHashSet<usize>> {
    let places: FxHashMap<&str, usize> =
        items.iter().enumerate().map(|(place, item)| (item.name.as_str(), place)).collect();
    let find = |names: Vec<(&str, bool)>, is_loaded: bool| -> FxHashSet<usize> {
        names
            .into_iter()
            .filter(|(_, loaded)| *loaded || !is_loaded)
            .filter_map(|(name, _)| places.get(name).copied())
            .collect()
    };
    // What each type names in its fields, its bases or its alias, for an adapter to follow.
    let held: Vec<FxHashSet<usize>> = items
        .iter()
        .map(|item| {
            let mut names = Vec::new();
            match &item.statement {
                Statement::Class { bases, body, .. } => {
                    for base in bases {
                        base.names(true, &mut names);
                    }
                    let fields =
                        body.iter().filter(|line| !matches!(line, Statement::Validator { .. }));
                    fields.for_each(|statement| reads(statement, true, &mut names));
                }
                Statement::Function { .. } => {}
                statement => reads(statement, true, &mut names),
            }
            find(names, false)
        })
        .collect();
    items
        .iter()
        .map(|item| {
            let mut names = Vec::new();
            match &item.statement {
                Statement::Class { bases, .. } => {
                    for base in bases {
                        base.names(true, &mut names);
                    }
                }
                statement => reads(statement, true, &mut names),
            }
            let mut found = find(names, true);
            if item.is_adapter {
                let mut next: Vec<usize> = found.iter().copied().collect();
                while let Some(place) = next.pop() {
                    for inner in held.get(place).into_iter().flatten() {
                        if found.insert(*inner) {
                            next.push(*inner);
                        }
                    }
                }
            }
            found
        })
        .collect()
}
