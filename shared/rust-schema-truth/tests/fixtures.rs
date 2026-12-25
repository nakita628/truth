//! The committed fixtures: each `input.json` generates its `output.py`, byte for byte.

use std::fs;
use std::path::PathBuf;

use schema_truth::{from_json, schema_to_pydantic};

/// `fixtures/pydantic`, which Bazel puts elsewhere than Cargo does.
fn fixtures() -> PathBuf {
    std::env::var_os("SCHEMA_TRUTH_FIXTURES")
        .map_or_else(|| PathBuf::from("../../fixtures/pydantic"), PathBuf::from)
}

#[test]
fn generates_what_is_committed() {
    let mut cases: Vec<PathBuf> = fs::read_dir(fixtures())
        .unwrap()
        .map(|entry| entry.unwrap().path())
        .filter(|path| path.join("input.json").exists())
        .collect();
    cases.sort();
    assert_ne!(cases.len(), 0);
    for case in cases {
        let [input, output] = ["input.json", "output.py"]
            .map(|file| fs::read_to_string(case.join(file)).unwrap_or_default());
        let source = from_json(&input).and_then(|schema| schema_to_pydantic(&schema));
        assert_eq!(source, Ok(output), "{}", case.display());
    }
}
