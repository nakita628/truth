import re
from typing import Any

from pydantic import MISSING, BaseModel, ConfigDict, TypeAdapter, model_validator

_extended_pattern = TypeAdapter(dict[str, str])
_extended_known = {"a"}


class _ExtendedOthers(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Extended(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_extended(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _extended_pattern.validate_python(
            {k: v for k, v in data.items() if re.search(r"^x-", k)}
        )
        _ExtendedOthers.model_validate(
            {
                k: v
                for k, v in data.items()
                if k not in _extended_known and not re.search(r"^x-", k)
            }
        )
        return data
