from typing import Annotated

from annotated_types import Predicate
from pydantic import StrictBool, StrictInt, TypeAdapter

_is_tuple_head = TypeAdapter(
    tuple[()] | tuple[str] | tuple[str, StrictBool]
).validator.isinstance_python
_is_tuple_rest = TypeAdapter(list[StrictInt]).validator.isinstance_python

Tuple = Annotated[
    list[str | StrictBool | StrictInt],
    Predicate(lambda v: _is_tuple_head(v[:2]) and _is_tuple_rest(v[2:])),
]
