from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, BeforeValidator, TypeAdapter, model_validator


class _ContactAnyOf1(BaseModel):
    first: Any


class _ContactAnyOf2(BaseModel):
    last: Any


class _ContactOneOf1(BaseModel):
    email: Any


class _ContactOneOf2(BaseModel):
    phone: Any


_contact_one_of_branches = [
    TypeAdapter(_ContactOneOf1).validator.isinstance_python,
    TypeAdapter(_ContactOneOf2).validator.isinstance_python,
]
_contact_one_of_rules = TypeAdapter(
    Annotated[
        Any,
        Predicate(
            lambda v: sum(accepts(v) for accepts in _contact_one_of_branches) == 1
        ),
    ]
)
_contact_any_of = TypeAdapter(_ContactAnyOf1 | _ContactAnyOf2)
_contact_one_of = TypeAdapter(
    Annotated[
        _ContactOneOf1 | _ContactOneOf2,
        BeforeValidator(_contact_one_of_rules.validate_python),
    ]
)


class Contact(BaseModel):
    email: str | MISSING = MISSING
    phone: str | MISSING = MISSING
    first: str | MISSING = MISSING
    last: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_contact(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _contact_any_of.validate_python(data)
        _contact_one_of.validate_python(data)
        return data
