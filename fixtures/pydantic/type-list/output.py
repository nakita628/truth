from typing import Annotated

from pydantic import MISSING, BaseModel, Field, StrictInt


class NodeObject(BaseModel):
    id: StrictInt


Node = list[StrictInt] | NodeObject


class SearchOwner(BaseModel):
    name: str


class Search(BaseModel):
    tags: Annotated[str, Field(min_length=2)] | list[str] | MISSING = MISSING
    owner: str | SearchOwner | None | MISSING = MISSING
    limit: str | Annotated[StrictInt, Field(ge=1)] | MISSING = MISSING
    node: Node | MISSING = MISSING
