from typing import Annotated, Any

from pydantic import (
    MISSING,
    BaseModel,
    BeforeValidator,
    StrictBool,
    StrictFloat,
    StrictInt,
    TypeAdapter,
    model_validator,
)


class _ConditionalOneThen(BaseModel):
    b: Any


class _ConditionalOneIf(BaseModel):
    a: Any


_is_conditional_one_if = TypeAdapter(_ConditionalOneIf).validator.isinstance_python


def _check_conditional_one(data: Any) -> Any:
    if not isinstance(data, dict):
        return data
    if _is_conditional_one_if(data):
        _ConditionalOneThen.model_validate(data)
    return data


class _ConditionalAllThen(BaseModel):
    b: Any


class _ConditionalAllElse(BaseModel):
    c: Any


class _ConditionalAllIf(BaseModel):
    a: Any


_is_conditional_all_if = TypeAdapter(_ConditionalAllIf).validator.isinstance_python


class ConditionalAll(BaseModel):
    a: str | MISSING = MISSING
    b: StrictInt | MISSING = MISSING
    c: StrictInt | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_conditional_all(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        if _is_conditional_all_if(data):
            _ConditionalAllThen.model_validate(data)
        else:
            _ConditionalAllElse.model_validate(data)
        return data


class _ConditionalBareThen(BaseModel):
    b: Any


_conditional_bare_then = TypeAdapter(
    str | StrictInt | StrictFloat | list[Any] | _ConditionalBareThen | StrictBool | None
)


class _ConditionalBareIf(BaseModel):
    a: Any


_is_conditional_bare_if = TypeAdapter(
    str | StrictInt | StrictFloat | list[Any] | _ConditionalBareIf | StrictBool | None
).validator.isinstance_python


def _check_conditional_bare(data: Any) -> Any:
    if _is_conditional_bare_if(data):
        _conditional_bare_then.validate_python(data)
    return data


class Conditional(BaseModel):
    one: (
        Annotated[dict[str, Any], BeforeValidator(_check_conditional_one)] | MISSING
    ) = MISSING
    all: ConditionalAll | MISSING = MISSING
    bare: Annotated[Any, BeforeValidator(_check_conditional_bare)] | MISSING = MISSING
