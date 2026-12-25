//! The Python face of schema-truth: the text of a document in, the source of a module out.

use pyo3::exceptions::PyValueError;
use pyo3::prelude::*;
use schema_truth::{DocumentError, from_json, from_yaml, schema_to_pydantic};
use serde_json::Value;

/// Generates from a document without holding up the other threads of the interpreter.
fn generate(
    py: Python<'_>,
    text: &str,
    read: fn(&str) -> Result<Value, DocumentError>,
) -> PyResult<String> {
    py.detach(|| {
        let schema = read(text)?;
        schema_to_pydantic(&schema)
    })
    .map_err(|error| PyValueError::new_err(error.to_string()))
}

/// The Pydantic models of a JSON Schema document written in JSON.
#[pyfunction]
fn json_to_pydantic(py: Python<'_>, text: &str) -> PyResult<String> {
    generate(py, text, from_json)
}

/// The Pydantic models of a JSON Schema document written in YAML.
#[pyfunction]
fn yaml_to_pydantic(py: Python<'_>, text: &str) -> PyResult<String> {
    generate(py, text, from_yaml)
}

/// The native module, behind the `schema_truth` package.
#[pymodule(name = "_native", gil_used = false)]
fn native(module: &Bound<'_, PyModule>) -> PyResult<()> {
    module.add("__version__", env!("CARGO_PKG_VERSION"))?;
    module.add_function(wrap_pyfunction!(json_to_pydantic, module)?)?;
    module.add_function(wrap_pyfunction!(yaml_to_pydantic, module)?)?;
    Ok(())
}
