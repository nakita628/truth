from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, StrictBool, StrictFloat, StrictInt

Tags = list[str]


class Untyped(BaseModel):
    sized: (
        str
        | StrictInt
        | StrictFloat
        | Annotated[
            list[Any],
            Field(min_length=1, max_length=2),
            Predicate(lambda v: all(x not in v[:i] for i, x in enumerate(v))),
        ]
        | dict[str, Any]
        | StrictBool
        | None
        | MISSING
    ) = MISSING
    listed: (
        str
        | StrictInt
        | StrictFloat
        | list[str]
        | dict[str, Any]
        | StrictBool
        | None
        | MISSING
    ) = MISSING
    short: (
        Annotated[str, Field(max_length=3)]
        | StrictInt
        | StrictFloat
        | list[Any]
        | dict[str, Any]
        | StrictBool
        | None
        | MISSING
    ) = MISSING
    positive: (
        str
        | Annotated[StrictInt, Field(gt=0)]
        | Annotated[StrictFloat, Field(gt=0)]
        | list[Any]
        | dict[str, Any]
        | StrictBool
        | None
        | MISSING
    ) = MISSING
    mixed: (
        Annotated[str, Field(min_length=2)]
        | StrictInt
        | StrictFloat
        | Annotated[list[Any], Field(min_length=1)]
        | dict[str, Any]
        | StrictBool
        | None
        | MISSING
    ) = MISSING
    refSized: Annotated[list[str], Field(min_length=1)] | MISSING = MISSING
    bounded: Annotated[list[str], Field(max_length=1)] | MISSING = MISSING
