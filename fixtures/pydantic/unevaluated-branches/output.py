from typing import Any, Literal

from pydantic import (
    MISSING,
    BaseModel,
    ConfigDict,
    StrictFloat,
    TypeAdapter,
    model_validator,
)

_schema_known = {"a", "kind", "b", "c2", "flag", "x", "y"}


class _SchemaOthers(BaseModel):
    model_config = ConfigDict(extra="forbid")


class _SchemaWithA(BaseModel):
    b: StrictFloat | MISSING = MISSING


class _SchemaWithConstructor(BaseModel):
    c2: StrictFloat | MISSING = MISSING


class _SchemaThen(BaseModel):
    x: StrictFloat | MISSING = MISSING


class _SchemaElse(BaseModel):
    y: StrictFloat | MISSING = MISSING


class _SchemaIf(BaseModel):
    kind: Literal["x"]
    flag: Literal[True] | MISSING = MISSING


_is_schema_if = TypeAdapter(_SchemaIf).validator.isinstance_python


class Schema(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: StrictFloat | MISSING = MISSING
    kind: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_schema(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _SchemaOthers.model_validate(
            {k: v for k, v in data.items() if k not in _schema_known}
        )
        if "a" in data:
            _SchemaWithA.model_validate(data)
        if "constructor" in data:
            _SchemaWithConstructor.model_validate(data)
        if _is_schema_if(data):
            _SchemaThen.model_validate(data)
        else:
            _SchemaElse.model_validate(data)
        return data
