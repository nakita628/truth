"""The modules the fixtures hold, as a project that commits them would import them."""

from __future__ import annotations

import os
import sys
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from typing import TYPE_CHECKING, Any

import pytest
from pydantic import TypeAdapter, ValidationError

if TYPE_CHECKING:
    from collections.abc import Callable
    from types import ModuleType

FIXTURES = Path(
    os.environ.get("SCHEMA_TRUTH_FIXTURES", Path(__file__).parents[3] / "fixtures" / "pydantic")
)
CASES = sorted(path.parent.name for path in FIXTURES.glob("*/input.json"))


def load(case: str) -> ModuleType:
    """Import the module of a case."""
    name = f"fixture_{case.replace('-', '_')}"
    if name not in sys.modules:
        spec = spec_from_file_location(name, FIXTURES / case / "output.py")
        assert spec is not None
        assert spec.loader is not None
        module = module_from_spec(spec)
        # Where Pydantic looks up a name that is written before it is declared.
        sys.modules[name] = module
        spec.loader.exec_module(module)
    return sys.modules[name]


def adapter(case: str, name: str) -> TypeAdapter[Any]:
    """Read a value as one of the types of a case."""
    return TypeAdapter(getattr(load(case), name))


def refusal(read: Callable[[], object]) -> list[tuple[str, str]]:
    """Read a value that is refused, and tell what each error is and where."""
    with pytest.raises(ValidationError) as caught:
        read()
    return [(error["type"], ".".join(map(str, error["loc"]))) for error in caught.value.errors()]
