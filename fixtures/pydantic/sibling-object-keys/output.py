from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, BeforeValidator, StrictFloat, TypeAdapter


class SiblingsBare(BaseModel):
    a: str | MISSING = MISSING


class SiblingsRequired(BaseModel):
    a: str


class SiblingsNumberOrObject(BaseModel):
    a: str | MISSING = MISSING


class SiblingsStringOrObject(BaseModel):
    a: str | MISSING = MISSING


class SiblingsEitherBase(BaseModel):
    kind: Any


class SiblingsEither1(SiblingsEitherBase):
    a: str


class SiblingsEither2(SiblingsEitherBase):
    b: str


_siblings_either_branches = [
    TypeAdapter(SiblingsEither1).validator.isinstance_python,
    TypeAdapter(SiblingsEither2).validator.isinstance_python,
]
_siblings_either_rules = TypeAdapter(
    Annotated[
        Any,
        Predicate(
            lambda v: sum(accepts(v) for accepts in _siblings_either_branches) == 1
        ),
    ]
)


class Siblings(BaseModel):
    bare: SiblingsBare | MISSING = MISSING
    required: SiblingsRequired | MISSING = MISSING
    numberOrObject: StrictFloat | SiblingsNumberOrObject | MISSING = MISSING
    stringOrObject: str | SiblingsStringOrObject | MISSING = MISSING
    either: (
        Annotated[
            SiblingsEither1 | SiblingsEither2,
            BeforeValidator(_siblings_either_rules.validate_python),
        ]
        | MISSING
    ) = MISSING
