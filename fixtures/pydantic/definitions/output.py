from pydantic import MISSING, BaseModel

C = str


class B(BaseModel):
    c: C | MISSING = MISSING


class A(BaseModel):
    b: B | MISSING = MISSING
