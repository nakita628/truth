"""Pydantic models from JSON Schema and OpenAPI documents, generated in Rust."""

import json
from typing import Any, TypeAlias

from schema_truth._native import __version__, json_to_pydantic

__all__ = ["JSONSchema", "__version__", "schema_to_pydantic"]

JSONSchema: TypeAlias = dict[str, Any] | bool
"""A schema as `json.load` reads it: `true` is one that takes every value."""


def schema_to_pydantic(schema: JSONSchema) -> str:
    """Generate the source of a module with the Pydantic models of a JSON Schema document.

    Args:
        schema: The document, as `json.load` reads it.

    Raises:
        ValueError: The document is no JSON Schema, or a `$ref` names nothing it holds.
    """
    return json_to_pydantic(json.dumps(schema, allow_nan=False))
