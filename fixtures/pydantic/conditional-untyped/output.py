from typing import Annotated, Any, Literal

from annotated_types import Predicate
from pydantic import (
    MISSING,
    BaseModel,
    BeforeValidator,
    Field,
    StrictBool,
    StrictFloat,
    StrictInt,
    TypeAdapter,
    model_validator,
)

_limits_amount_then = TypeAdapter(
    Annotated[str, Field(pattern=r"^[0-9]+$")] | StrictFloat
)
_limits_amount_else = TypeAdapter(str | Annotated[StrictFloat, Field(ge=0)])
_is_limits_amount_if = TypeAdapter(str).validator.isinstance_python


def _check_limits_amount(data: Any) -> Any:
    if _is_limits_amount_if(data):
        _limits_amount_then.validate_python(data)
    else:
        _limits_amount_else.validate_python(data)
    return data


_limits_size_also_then = TypeAdapter(str | Annotated[StrictInt, Field(le=9)])
_is_limits_size_also_if = TypeAdapter(StrictInt).validator.isinstance_python


def _check_limits_size_also(data: Any) -> Any:
    if _is_limits_size_also_if(data):
        _limits_size_also_then.validate_python(data)
    return data


_limits_size_also = TypeAdapter(
    Annotated[str | StrictInt, BeforeValidator(_check_limits_size_also)]
)


def _check_limits_size(data: Any) -> Any:
    _limits_size_also.validate_python(data)
    return data


_limits_note_then = TypeAdapter(
    Annotated[str, Field(min_length=2)]
    | StrictInt
    | StrictFloat
    | list[Any]
    | dict[str, Any]
    | StrictBool
    | None
)
_is_limits_note_if = TypeAdapter(str).validator.isinstance_python


def _check_limits_note(data: Any) -> Any:
    if _is_limits_note_if(data):
        _limits_note_then.validate_python(data)
    return data


_limits_contact1_then = TypeAdapter(Annotated[Any, Predicate(lambda v: False)])
_is_limits_contact1_if = TypeAdapter(
    Annotated[Any, Predicate(lambda v: False)]
).validator.isinstance_python


def _check_limits_contact1(data: Any) -> Any:
    if _is_limits_contact1_if(data):
        _limits_contact1_then.validate_python(data)
    return data


class _LimitsContact2Then(BaseModel):
    phone: Annotated[str, Field(min_length=3)]


class LimitsContact2(BaseModel):
    phone: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_limits_contact2(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        if True:
            _LimitsContact2Then.model_validate(data)
        return data


class Limits(BaseModel):
    amount: (
        Annotated[str | StrictFloat, BeforeValidator(_check_limits_amount)] | MISSING
    ) = MISSING
    size: (
        Annotated[Literal["s", "xl", 1, 20], BeforeValidator(_check_limits_size)]
        | MISSING
    ) = MISSING
    note: Annotated[Any, BeforeValidator(_check_limits_note)] | MISSING = MISSING
    contact: (
        Annotated[str, BeforeValidator(_check_limits_contact1)]
        | LimitsContact2
        | MISSING
    ) = MISSING
