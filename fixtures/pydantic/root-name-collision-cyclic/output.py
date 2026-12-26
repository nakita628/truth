from __future__ import annotations

from pydantic import MISSING, BaseModel, ConfigDict, Field, StrictFloat


class Node2(BaseModel):
    model_config = ConfigDict(serialize_by_alias=True)

    value: StrictFloat
    next: Node2 | MISSING = MISSING
    list_: Node | MISSING = Field(default=MISSING, alias="list")


class Node(BaseModel):
    first: Node2
