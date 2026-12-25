from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, StrictBool, StrictInt, TypeAdapter

_is_lists_pair_head = TypeAdapter(
    tuple[()] | tuple[str] | tuple[str, StrictInt]
).validator.isinstance_python
_is_lists_pair_rest = TypeAdapter(list[StrictBool]).validator.isinstance_python
_is_lists_open_head = TypeAdapter(
    tuple[()] | tuple[str] | tuple[str, StrictInt]
).validator.isinstance_python
_is_lists_rest_head = TypeAdapter(tuple[()] | tuple[str]).validator.isinstance_python
_is_lists_rest_rest = TypeAdapter(list[StrictInt]).validator.isinstance_python
_is_lists_filled_head = TypeAdapter(
    tuple[()] | tuple[str] | tuple[str, StrictInt]
).validator.isinstance_python


class Lists(BaseModel):
    pair: (
        Annotated[
            list[str | StrictInt | StrictBool],
            Predicate(
                lambda v: _is_lists_pair_head(v[:2]) and _is_lists_pair_rest(v[2:])
            ),
        ]
        | MISSING
    ) = MISSING
    open: (
        Annotated[list[Any], Predicate(lambda v: _is_lists_open_head(v[:2]))] | MISSING
    ) = MISSING
    closed: tuple[()] | tuple[str] | tuple[str, StrictInt] | MISSING = MISSING
    rest: (
        Annotated[
            list[str | StrictInt],
            Predicate(
                lambda v: _is_lists_rest_head(v[:1]) and _is_lists_rest_rest(v[1:])
            ),
        ]
        | MISSING
    ) = MISSING
    filled: Annotated[list[Any], Predicate(lambda v: _is_lists_filled_head(v[:2]))] = [
        "a",
        1,
    ]
