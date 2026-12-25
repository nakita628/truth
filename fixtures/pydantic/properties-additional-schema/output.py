import re
from typing import Any

from pydantic import BaseModel, ConfigDict, StrictInt, TypeAdapter, model_validator

_tagged_pattern = TypeAdapter(dict[str, str])
_tagged_known = {"name"}
_tagged_others = TypeAdapter(dict[str, StrictInt])


class Tagged(BaseModel):
    model_config = ConfigDict(extra="allow")

    name: str

    @model_validator(mode="before")
    @classmethod
    def _check_tagged(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _tagged_pattern.validate_python(
            {k: v for k, v in data.items() if re.search(r"^x-", k)}
        )
        _tagged_others.validate_python(
            {
                k: v
                for k, v in data.items()
                if k not in _tagged_known and not re.search(r"^x-", k)
            }
        )
        return data
