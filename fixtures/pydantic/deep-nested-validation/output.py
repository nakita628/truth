from typing import Annotated

from pydantic import MISSING, BaseModel, EmailStr, Field


class UserAddress(BaseModel):
    city: str | MISSING = MISSING
    zip: Annotated[str, Field(pattern=r"^[0-9]{3}-[0-9]{4}$")] | MISSING = MISSING


class User(BaseModel):
    name: Annotated[str, Field(min_length=1)]
    email: EmailStr
    address: UserAddress | MISSING = MISSING
