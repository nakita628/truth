from typing import Annotated, Any, Literal

from annotated_types import Predicate
from pydantic import (
    MISSING,
    BaseModel,
    BeforeValidator,
    Field,
    TypeAdapter,
    model_validator,
)

_schema_none_size = TypeAdapter(dict[Annotated[Any, Predicate(lambda v: False)], Any])


class SchemaNone(BaseModel):
    a: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_schema_none(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _schema_none_size.validate_python(data)
        return data


_schema_mixed_size = TypeAdapter(dict[Literal["a"], Any])


class SchemaMixed(BaseModel):
    a: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_schema_mixed(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _schema_mixed_size.validate_python(data)
        return data


_schema_both_key_also = TypeAdapter(Annotated[str, Field(pattern=r"^[a-z]+$")])


class Schema(BaseModel):
    none: SchemaNone | MISSING = MISSING
    mixed: SchemaMixed | MISSING = MISSING
    record: dict[Annotated[Any, Predicate(lambda v: False)], str] | MISSING = MISSING
    bare: dict[Annotated[Any, Predicate(lambda v: False)], Any] | MISSING = MISSING
    pattern: dict[Annotated[str, Field(pattern=r"^a")], Any] | MISSING = MISSING
    open: dict[Annotated[str, Field(pattern=r"^a")], Any] | MISSING = MISSING
    both: (
        dict[
            Annotated[
                Literal["a", "B"],
                BeforeValidator(_schema_both_key_also.validate_python),
            ],
            Any,
        ]
        | MISSING
    ) = MISSING
    closed: dict[Annotated[Any, Predicate(lambda v: False)], Any] | MISSING = MISSING
    single: dict[Literal["a"], Any] | MISSING = MISSING
    letters: dict[Annotated[str, Field(pattern=r"^\p{L}+$")], Any] | MISSING = MISSING
    short: dict[Annotated[str, Field(min_length=1, max_length=2)], Any] | MISSING = (
        MISSING
    )
