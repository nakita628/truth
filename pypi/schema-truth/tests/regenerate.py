"""Writes every `output.py` of the fixtures again, for a change to the generator to be reviewed."""

from __future__ import annotations

from generated import CASES, FIXTURES
from schema_truth.cli import main

if __name__ == "__main__":
    for case in CASES:
        main([str(FIXTURES / case / "input.json"), "-o", str(FIXTURES / case / "output.py")])
