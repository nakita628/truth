from typing import Annotated, Any, Literal

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, StrictFloat, TypeAdapter

_is_nots_short_not = TypeAdapter(
    Annotated[str, Field(max_length=1)]
).validator.isinstance_python
_is_nots_name_not = TypeAdapter(Literal["root"]).validator.isinstance_python
_is_nots_small_not = TypeAdapter(
    Annotated[StrictFloat, Field(ge=0)]
).validator.isinstance_python


class Nots(BaseModel):
    short: Annotated[Any, Predicate(lambda v: not _is_nots_short_not(v))] | MISSING = (
        MISSING
    )
    name: Annotated[str, Predicate(lambda v: not _is_nots_name_not(v))] | MISSING = (
        MISSING
    )
    small: Annotated[Any, Predicate(lambda v: not _is_nots_small_not(v))] | MISSING = (
        MISSING
    )
