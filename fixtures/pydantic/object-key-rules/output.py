import re
from typing import Any

from pydantic import BaseModel, ConfigDict, StrictInt, TypeAdapter, model_validator

_key_rules_pattern = TypeAdapter(dict[str, str])
_key_rules_known = {"a"}
_key_rules_others = TypeAdapter(dict[str, StrictInt])


class KeyRules(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str
    kind: Any

    @model_validator(mode="before")
    @classmethod
    def _check_key_rules(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _key_rules_pattern.validate_python(
            {k: v for k, v in data.items() if re.search(r"^x-", k)}
        )
        _key_rules_others.validate_python(
            {
                k: v
                for k, v in data.items()
                if k not in _key_rules_known and not re.search(r"^x-", k)
            }
        )
        return data
