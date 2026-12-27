from typing import Annotated, Any, Literal

from pydantic import MISSING, BaseModel, BeforeValidator, Field, TypeAdapter

Short = Annotated[str, Field(max_length=2)]

_parcel_code_then = TypeAdapter(Annotated[str, Field(pattern=r"^x")] | None)
_is_parcel_code_if = TypeAdapter(Short).validator.isinstance_python


def _check_parcel_code(data: Any) -> Any:
    if _is_parcel_code_if(data):
        _parcel_code_then.validate_python(data)
    return data


_parcel_size_also_then = TypeAdapter(Annotated[str, Field(pattern=r"^x")])
_is_parcel_size_also_if = TypeAdapter(Short).validator.isinstance_python


def _check_parcel_size_also(data: Any) -> Any:
    if _is_parcel_size_also_if(data):
        _parcel_size_also_then.validate_python(data)
    return data


_parcel_size_also = TypeAdapter(
    Annotated[str, BeforeValidator(_check_parcel_size_also)]
)


def _check_parcel_size(data: Any) -> Any:
    _parcel_size_also.validate_python(data)
    return data


class Parcel(BaseModel):
    code: (
        Annotated[
            Annotated[str, Field(min_length=1)] | None,
            BeforeValidator(_check_parcel_code),
        ]
        | MISSING
    ) = MISSING
    size: (
        Annotated[
            Literal["child's", "xs", "s", "large"], BeforeValidator(_check_parcel_size)
        ]
        | MISSING
    ) = MISSING
