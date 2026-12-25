"""The generated modules under a strict type checker. Bazel leaves this one to `pnpm lint`."""

from __future__ import annotations

import shutil
from typing import TYPE_CHECKING

from mypy import api

from generated import CASES, FIXTURES

if TYPE_CHECKING:
    from pathlib import Path


def test_the_generated_modules_are_strictly_typed(tmp_path: Path) -> None:
    for case in CASES:
        # Every module is called `output`, and mypy takes one of a name.
        name = f"case_{case.replace('-', '_').replace('$', '')}.py"
        shutil.copy(FIXTURES / case / "output.py", tmp_path / name)
    options = ["--strict", "--python-version", "3.10", "--cache-dir", str(tmp_path / ".cache")]
    report, trouble, code = api.run([*options, str(tmp_path)])
    assert (report, trouble, code) == (
        f"Success: no issues found in {len(CASES)} source files\n",
        "",
        0,
    )
