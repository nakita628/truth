from typing import Annotated, Any, Literal

from annotated_types import Not, Predicate
from pydantic import (
    MISSING,
    BaseModel,
    Field,
    StrictBool,
    StrictFloat,
    StrictInt,
    TypeAdapter,
    model_validator,
)


class ContactsContact(BaseModel):
    name: str


class _ContactsMethodNot(BaseModel):
    email: Any
    phone: Any


_contacts_method_not = TypeAdapter(
    Annotated[Any, Not(TypeAdapter(_ContactsMethodNot).validator.isinstance_python)]
)


class ContactsMethod(BaseModel):
    name: str
    email: str | MISSING = MISSING
    phone: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_contacts_method(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _contacts_method_not.validate_python(data)
        return data


_is_contacts_code_not = TypeAdapter(Literal["ab"]).validator.isinstance_python


class Contacts(BaseModel):
    contact: ContactsContact | MISSING = MISSING
    method: ContactsMethod | MISSING = MISSING
    code: (
        Annotated[
            Annotated[str, Field(min_length=2)]
            | StrictInt
            | StrictFloat
            | list[Any]
            | dict[str, Any]
            | StrictBool
            | None,
            Predicate(lambda v: not _is_contacts_code_not(v)),
        ]
        | MISSING
    ) = MISSING
