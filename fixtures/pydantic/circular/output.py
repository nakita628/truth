from __future__ import annotations

from typing import Any

from pydantic import MISSING, BaseModel

A = dict[str, Any]


class B(BaseModel):
    a: A2 | MISSING = MISSING


class A2(BaseModel):
    b: B | MISSING = MISSING
