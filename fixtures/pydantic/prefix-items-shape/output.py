from __future__ import annotations

from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, StrictBool, StrictInt, TypeAdapter
from typing_extensions import TypeAliasType

_is_tuples_open_head = TypeAdapter(
    tuple[()] | tuple[str] | tuple[str, StrictInt]
).validator.isinstance_python
_is_tuples_rest_head = TypeAdapter(tuple[()] | tuple[str]).validator.isinstance_python
_is_tuples_rest_rest = TypeAdapter(list[StrictBool]).validator.isinstance_python
_is_tuples_at_least_head = TypeAdapter(
    tuple[str] | tuple[str, StrictInt]
).validator.isinstance_python
_is_tuples_long_head = TypeAdapter(tuple[str]).validator.isinstance_python


class Tuples(BaseModel):
    open: (
        Annotated[list[Any], Predicate(lambda v: _is_tuples_open_head(v[:2]))] | MISSING
    ) = MISSING
    rest: (
        Annotated[
            list[str | StrictBool],
            Predicate(
                lambda v: _is_tuples_rest_head(v[:1]) and _is_tuples_rest_rest(v[1:])
            ),
        ]
        | MISSING
    ) = MISSING
    closed: tuple[()] | tuple[str] | tuple[str, StrictInt] | MISSING = MISSING
    pair: tuple[str, StrictInt] | MISSING = MISSING
    atLeast: (
        Annotated[
            list[Any],
            Field(min_length=1),
            Predicate(lambda v: _is_tuples_at_least_head(v[:2])),
        ]
        | MISSING
    ) = MISSING
    long: (
        Annotated[
            list[Any],
            Field(min_length=2, max_length=3),
            Predicate(lambda v: _is_tuples_long_head(v[:1])),
        ]
        | MISSING
    ) = MISSING
    tree: Node | MISSING = MISSING


Node = TypeAliasType("Node", "tuple[()] | tuple[str] | tuple[str, Node]")
