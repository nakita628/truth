from typing import Annotated

from pydantic import MISSING, BaseModel, Field

Tags = Annotated[list[str], Field(max_length=3)]

Code = Annotated[str, Field(min_length=1)]


class Person(BaseModel):
    name: str


class RefSiblingsOwner(Person):
    email: str


class RefSiblings(BaseModel):
    tags: Annotated[list[str], Field(min_length=1, max_length=3)] | MISSING = MISSING
    code: Annotated[str, Field(min_length=1, max_length=3)] | MISSING = MISSING
    owner: RefSiblingsOwner | MISSING = MISSING
    leaves: (
        Annotated[list[Annotated[str, Field(min_length=1)]], Field(max_length=2)]
        | MISSING
    ) = MISSING
    plain: Annotated[str, Field(min_length=1)] | MISSING = Field(
        default=MISSING,
        description="A type alone is not read as a keyword beside the reference",
    )
    optionalOwner: Person | None | MISSING = Field(
        default=MISSING, description="Described and nullable only"
    )
