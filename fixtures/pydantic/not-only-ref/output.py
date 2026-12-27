from typing import Annotated, Any, Literal

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, StrictInt, TypeAdapter

Reserved = Annotated[str, Field(max_length=2)]

Small = Annotated[StrictInt, Field(le=2)]

_is_owner_nick_not = TypeAdapter(Reserved).validator.isinstance_python


class Owner(BaseModel):
    nick: Annotated[str | None, Predicate(lambda v: not _is_owner_nick_not(v))]


_is_account_name_not = TypeAdapter(Reserved).validator.isinstance_python
_is_account_size_not = TypeAdapter(Small).validator.isinstance_python


class Account(BaseModel):
    name: Annotated[str, Predicate(lambda v: not _is_account_name_not(v))] | MISSING = (
        MISSING
    )
    level: Literal["abc"] | MISSING = MISSING
    size: Annotated[Any, Predicate(lambda v: not _is_account_size_not(v))] | MISSING = (
        MISSING
    )
    owner: Owner | MISSING = MISSING
