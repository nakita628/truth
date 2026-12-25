from __future__ import annotations

from pydantic import MISSING, BaseModel


class Schema(BaseModel):
    children: list[Schema] | MISSING = MISSING
