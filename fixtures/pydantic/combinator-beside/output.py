from pydantic import MISSING, BaseModel, ConfigDict, StrictBool, StrictFloat


class BesideClosed(BaseModel):
    model_config = ConfigDict(extra="forbid")

    b: str
    a: str | MISSING = MISSING


class Beside(BaseModel):
    closed: BesideClosed | MISSING = MISSING
    either: str | StrictFloat | MISSING = MISSING
    any: str | StrictBool | MISSING = MISSING
