from pydantic import MISSING, BaseModel


class Right(BaseModel):
    b: str | MISSING = MISSING
    a: str | MISSING = MISSING


class Left(BaseModel):
    a: str | MISSING = MISSING
    b: str | MISSING = MISSING


class Pair(BaseModel):
    left: Left | MISSING = MISSING
