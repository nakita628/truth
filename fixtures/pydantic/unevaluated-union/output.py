from pydantic import MISSING, BaseModel, ConfigDict, StrictFloat


class UnevaluatedEither1(BaseModel):
    model_config = ConfigDict(extra="forbid")

    a: str


class UnevaluatedEither2(BaseModel):
    model_config = ConfigDict(extra="forbid")

    d: StrictFloat


class UnevaluatedMixed2(BaseModel):
    model_config = ConfigDict(extra="forbid")

    a: str | MISSING = MISSING


class UnevaluatedBesideBase(BaseModel):
    b: str


class UnevaluatedBeside1(UnevaluatedBesideBase):
    model_config = ConfigDict(extra="forbid")

    a: str


class UnevaluatedBeside2(UnevaluatedBesideBase):
    model_config = ConfigDict(extra="forbid")

    c: str


class Unevaluated(BaseModel):
    either: UnevaluatedEither1 | UnevaluatedEither2 | MISSING = MISSING
    mixed: str | UnevaluatedMixed2 | MISSING = MISSING
    beside: UnevaluatedBeside1 | UnevaluatedBeside2 | MISSING = MISSING
