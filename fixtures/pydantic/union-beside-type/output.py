from typing import Annotated, Literal

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, StrictInt, TypeAdapter


class BesideBatch1Item(BaseModel):
    sku: str


class BesideBatch2Item(BaseModel):
    sku: str


_beside_code_branches = [
    TypeAdapter(Annotated[str, Field(max_length=1)]).validator.isinstance_python,
    TypeAdapter(Annotated[str, Field(min_length=3)]).validator.isinstance_python,
]


class Beside(BaseModel):
    batch: (
        Annotated[list[BesideBatch1Item], Field(min_length=1, max_length=1)]
        | Annotated[list[BesideBatch2Item], Field(min_length=3)]
        | MISSING
    ) = MISSING
    code: (
        Annotated[
            Annotated[str, Field(max_length=1)] | Annotated[str, Field(min_length=3)],
            Predicate(
                lambda v: sum(accepts(v) for accepts in _beside_code_branches) == 1
            ),
        ]
        | MISSING
    ) = MISSING
    level: (
        Annotated[StrictInt, Field(ge=10)] | Annotated[StrictInt, Field(le=0)] | MISSING
    ) = MISSING
    label: Literal["cover"] | MISSING = MISSING
    kind: Literal["a", "b"] | MISSING = MISSING
