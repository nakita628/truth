from pydantic import MISSING, BaseModel


class Address(BaseModel):
    street: str
    city: str


class User(BaseModel):
    name: str
    address: Address | MISSING = MISSING
