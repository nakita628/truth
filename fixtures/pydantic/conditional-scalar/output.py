from typing import Annotated, Any

from pydantic import (
    MISSING,
    BaseModel,
    BeforeValidator,
    Field,
    StrictFloat,
    StrictInt,
    TypeAdapter,
)

_conditionals_code_then = TypeAdapter(Annotated[str, Field(pattern=r"^x$")])
_is_conditionals_code_if = TypeAdapter(
    Annotated[str, Field(max_length=1)]
).validator.isinstance_python


def _check_conditionals_code(data: Any) -> Any:
    if _is_conditionals_code_if(data):
        _conditionals_code_then.validate_python(data)
    return data


_conditionals_level_then = TypeAdapter(Annotated[StrictInt, Field(multiple_of=5)])
_conditionals_level_else = TypeAdapter(Annotated[StrictInt, Field(le=3)])
_is_conditionals_level_if = TypeAdapter(
    Annotated[StrictInt, Field(ge=10)]
).validator.isinstance_python


def _check_conditionals_level(data: Any) -> Any:
    if _is_conditionals_level_if(data):
        _conditionals_level_then.validate_python(data)
    else:
        _conditionals_level_else.validate_python(data)
    return data


_conditionals_tags_then = TypeAdapter(Annotated[list[Any], Field(min_length=1)])
_is_conditionals_tags_if = TypeAdapter(
    Annotated[list[Any], Field(max_length=1)]
).validator.isinstance_python


def _check_conditionals_tags(data: Any) -> Any:
    if _is_conditionals_tags_if(data):
        _conditionals_tags_then.validate_python(data)
    return data


class Conditionals(BaseModel):
    code: Annotated[str, BeforeValidator(_check_conditionals_code)] | MISSING = MISSING
    level: (
        Annotated[StrictInt, BeforeValidator(_check_conditionals_level)] | MISSING
    ) = MISSING
    tags: (
        Annotated[list[StrictFloat], BeforeValidator(_check_conditionals_tags)]
        | MISSING
    ) = MISSING
