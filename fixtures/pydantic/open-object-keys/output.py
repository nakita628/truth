from typing import Annotated, Any, Literal

from pydantic import MISSING, BaseModel, ConfigDict, Field, TypeAdapter, model_validator


class OpenOpen(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str | MISSING = MISSING


class OpenMerged(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str
    b: str


class _OpenCondThen(BaseModel):
    b: Any


class _OpenCondIf(BaseModel):
    a: Literal["x"]


_is_open_cond_if = TypeAdapter(_OpenCondIf).validator.isinstance_python


class OpenCond(BaseModel):
    a: str | MISSING = MISSING
    b: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_open_cond(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        if _is_open_cond_if(data):
            _OpenCondThen.model_validate(data)
        return data


class Open(BaseModel):
    open: OpenOpen | MISSING = MISSING
    counted: Annotated[dict[str, Any], Field(min_length=2)] | MISSING = MISSING
    merged: OpenMerged | MISSING = MISSING
    cond: OpenCond | MISSING = MISSING
