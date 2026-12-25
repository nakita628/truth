"""The function and the command: a document in, the fixture's module out."""

from __future__ import annotations

import json
import re
from typing import TYPE_CHECKING

import pytest

import schema_truth
from generated import CASES, FIXTURES
from schema_truth import schema_to_pydantic
from schema_truth.cli import main

if TYPE_CHECKING:
    from pathlib import Path

JSON = '{"type": "object", "required": ["name"], "properties": {"name": {"type": "string"}}}'
YAML = "type: object\nrequired: [name]\nproperties:\n  name: { type: string }\n"
MODEL = "from pydantic import BaseModel\n\n\nclass Model(BaseModel):\n    name: str\n"


def test_there_are_fixtures() -> None:
    assert CASES


@pytest.mark.parametrize("case", CASES)
def test_the_function_generates_what_is_committed(case: str) -> None:
    schema = json.loads((FIXTURES / case / "input.json").read_text(encoding="utf-8"))
    output = (FIXTURES / case / "output.py").read_text(encoding="utf-8")
    assert schema_to_pydantic(schema) == output


@pytest.mark.parametrize(
    ("schema", "message"),
    [
        ({"$ref": "#/$defs/Pet"}, "`$ref: #/$defs/Pet` names nothing in the document"),
        ({"$ref": "./pet.json"}, "`$ref: ./pet.json` names nothing in the document"),
        ({"maximum": float("nan")}, "Out of range float values are not JSON compliant"),
    ],
)
def test_a_document_that_cannot_be_read_is_a_value_error(
    schema: dict[str, object], message: str
) -> None:
    with pytest.raises(ValueError, match=re.escape(message)):
        schema_to_pydantic(schema)


@pytest.mark.parametrize(
    ("name", "text"),
    [
        ("input.json", JSON),
        ("input.json", f"\ufeff{JSON}"),
        ("input.yaml", YAML),
        ("input.yml", YAML),
    ],
    ids=["json", "byte-order-mark", "yaml", "yml"],
)
def test_the_command_writes_the_module(
    name: str, text: str, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    source, output = tmp_path / name, tmp_path / "models" / "user.py"
    source.write_text(text, encoding="utf-8")
    assert main([str(source), "--output", str(output)]) == 0
    assert output.read_text(encoding="utf-8") == MODEL
    assert capsys.readouterr() == (f"Generated: {output}\n", "")


@pytest.mark.parametrize(
    ("name", "text", "message"),
    [
        ("input.json", "{", "EOF while parsing an object at line 1 column 1"),
        ("input.yaml", "a: [1", "unclosed bracket '[' at line 1, column 4"),
        ("input.json", "[]", "a JSON Schema is an object or a boolean"),
    ],
)
def test_the_command_reports_a_document_it_cannot_read(
    name: str, text: str, message: str, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    source, output = tmp_path / name, tmp_path / "output.py"
    source.write_text(text, encoding="utf-8")
    assert main([str(source), "-o", str(output)]) == 1
    assert not output.exists()
    assert capsys.readouterr() == ("", f"schema-truth-pydantic: error: {message}\n")


def test_the_command_refuses_another_kind_of_file(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    with pytest.raises(SystemExit) as caught:
        main([str(tmp_path / "input.toml"), "-o", str(tmp_path / "output.py")])
    assert caught.value.code == 2
    assert capsys.readouterr().err.endswith("input.toml: a document ends in .json, .yaml, .yml\n")


def test_the_command_says_its_version(capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit) as caught:
        main(["--version"])
    assert caught.value.code == 0
    assert capsys.readouterr().out == f"{schema_truth.__version__}\n"
