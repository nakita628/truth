from typing import Any

from pydantic import MISSING, BaseModel, ConfigDict, Field, StrictInt, model_validator


class _OwnKeysDepWithItS(BaseModel):
    model_config = ConfigDict(serialize_by_alias=True)

    back_slash: Any = Field(alias="back\\slash")


class _OwnKeysDepWithToString(BaseModel):
    x: StrictInt


class OwnKeysDep(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_own_keys_dep(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        if "it's" in data:
            _OwnKeysDepWithItS.model_validate(data)
        if "toString" in data:
            _OwnKeysDepWithToString.model_validate(data)
        return data


class OwnKeysReq(BaseModel):
    toString: Any


class OwnKeys(BaseModel):
    dep: OwnKeysDep | MISSING = MISSING
    req: OwnKeysReq | MISSING = MISSING
