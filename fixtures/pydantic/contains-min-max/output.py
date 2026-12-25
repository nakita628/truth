from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import StrictInt, TypeAdapter

_is_int_list_contains = TypeAdapter(StrictInt).validator.isinstance_python

IntList = Annotated[
    list[Any], Predicate(lambda v: 2 <= sum(map(_is_int_list_contains, v)) <= 3)
]
