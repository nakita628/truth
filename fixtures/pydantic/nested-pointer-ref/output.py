from __future__ import annotations

from pydantic import MISSING, BaseModel


class Tag(BaseModel):
    label: str | MISSING = MISSING


class Node(BaseModel):
    children: list[Node] | MISSING = MISSING


class ApiSpec(BaseModel):
    tags: list[Tag] | MISSING = MISSING
    root: Node | MISSING = MISSING


class Api(BaseModel):
    name: str
    spec: ApiSpec | MISSING = MISSING
