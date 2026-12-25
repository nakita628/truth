from typing import Annotated, Literal

from annotated_types import Predicate
from pydantic import Field, StrictInt, TypeAdapter

_is_amount_not = TypeAdapter(Literal[0]).validator.isinstance_python

Amount = Annotated[
    StrictInt,
    Field(ge=-9223372036854775808, le=9223372036854775807),
    Predicate(lambda v: not _is_amount_not(v)),
]
