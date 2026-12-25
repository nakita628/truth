from pydantic import MISSING, BaseModel, ConfigDict, Field


class ShadowedTyped(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str | MISSING = MISSING
    __pydantic_extra__: dict[str, str] = Field(init=False)


class ShadowedOpen(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str | MISSING = MISSING


class Shadowed(BaseModel):
    typed: ShadowedTyped | MISSING = MISSING
    open: ShadowedOpen | MISSING = MISSING
