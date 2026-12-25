from pydantic import MISSING, BaseModel, StrictFloat


class Model(BaseModel):
    name: str
    age: StrictFloat | MISSING = MISSING
