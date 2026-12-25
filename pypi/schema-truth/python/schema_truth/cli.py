"""The `schema-truth-pydantic` command: a JSON Schema file in, a Python module out."""

import argparse
import sys
from collections.abc import Sequence
from pathlib import Path

from schema_truth._native import __version__, json_to_pydantic, yaml_to_pydantic

_GENERATORS = {".json": json_to_pydantic, ".yaml": yaml_to_pydantic, ".yml": yaml_to_pydantic}


def main(arguments: Sequence[str] | None = None) -> int:
    """Run the command, and return its exit code."""
    parser = argparse.ArgumentParser(
        prog="schema-truth-pydantic",
        description="Generate Pydantic models from a JSON Schema or OpenAPI document.",
    )
    parser.add_argument(
        "input", type=Path, metavar="input.{json,yaml}", help="document to generate from"
    )
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        required=True,
        metavar="output.py",
        help="Python file the models are written to",
    )
    parser.add_argument("--version", action="version", version=__version__)
    options = parser.parse_args(arguments)

    generate = _GENERATORS.get(options.input.suffix)
    if generate is None:
        parser.error(f"{options.input}: a document ends in {', '.join(_GENERATORS)}")
    try:
        # A byte order mark is no part of the document.
        source = generate(options.input.read_text(encoding="utf-8-sig"))
        options.output.parent.mkdir(parents=True, exist_ok=True)
        options.output.write_text(source, encoding="utf-8", newline="\n")
    except (OSError, ValueError) as error:
        sys.stderr.write(f"{parser.prog}: error: {error}\n")
        return 1
    sys.stdout.write(f"Generated: {options.output}\n")
    return 0
