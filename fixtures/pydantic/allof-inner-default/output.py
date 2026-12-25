from pydantic import MISSING, BaseModel


class InnerDefaultP(BaseModel):
    b: str | MISSING = MISSING
    c: str = "d"


class InnerDefault(BaseModel):
    p: InnerDefaultP | MISSING = MISSING
