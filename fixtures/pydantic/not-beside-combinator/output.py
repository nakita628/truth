from typing import Annotated, Any, Literal

from annotated_types import Not, Predicate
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

_is_exclusions_code_not = TypeAdapter(Literal["root"]).validator.isinstance_python
_is_exclusions_name_not = TypeAdapter(
    Annotated[str, Field(pattern=r"^x")]
).validator.isinstance_python


class _ExclusionsPet1Not(BaseModel):
    moo: Any


_exclusions_pet1_not = TypeAdapter(
    Annotated[Any, Not(TypeAdapter(_ExclusionsPet1Not).validator.isinstance_python)]
)


class ExclusionsPet1(BaseModel):
    meow: str

    @model_validator(mode="before")
    @classmethod
    def _check_exclusions_pet1(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _exclusions_pet1_not.validate_python(data)
        return data


class _ExclusionsPet2Not(BaseModel):
    moo: Any


_exclusions_pet2_not = TypeAdapter(
    Annotated[Any, Not(TypeAdapter(_ExclusionsPet2Not).validator.isinstance_python)]
)


class ExclusionsPet2(BaseModel):
    bark: str

    @model_validator(mode="before")
    @classmethod
    def _check_exclusions_pet2(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _exclusions_pet2_not.validate_python(data)
        return data


_exclusions_pet_branches = [
    TypeAdapter(ExclusionsPet1).validator.isinstance_python,
    TypeAdapter(ExclusionsPet2).validator.isinstance_python,
]
_exclusions_pet_rules = TypeAdapter(
    Annotated[
        Any,
        Predicate(
            lambda v: sum(accepts(v) for accepts in _exclusions_pet_branches) == 1
        ),
    ]
)
_is_exclusions_id_not = TypeAdapter(Literal[0, False]).validator.isinstance_python
_exclusions_id_any_of = TypeAdapter(
    Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
    | StrictBool
)


class Exclusions(BaseModel):
    code: (
        Annotated[
            str | StrictFloat, Predicate(lambda v: not _is_exclusions_code_not(v))
        ]
        | MISSING
    ) = MISSING
    name: (
        Annotated[
            str,
            Field(min_length=2),
            Predicate(lambda v: not _is_exclusions_name_not(v)),
        ]
        | MISSING
    ) = MISSING
    pet: (
        Annotated[
            ExclusionsPet1 | ExclusionsPet2,
            BeforeValidator(_exclusions_pet_rules.validate_python),
        ]
        | MISSING
    ) = MISSING
    id: (
        Annotated[
            StrictInt | StrictBool,
            Predicate(lambda v: not _is_exclusions_id_not(v)),
            BeforeValidator(_exclusions_id_any_of.validate_python),
        ]
        | MISSING
    ) = MISSING
