from __future__ import annotations

from typing import Annotated, Literal

from pydantic import MISSING, BaseModel, Field, StrictFloat


class Branch(BaseModel):
    kind: Literal["branch"]
    children: list[Node]


class Leaf(BaseModel):
    kind: Literal["leaf"]
    value: StrictFloat | MISSING = MISSING


Node = Annotated[Branch | Leaf, Field(discriminator="kind")]
