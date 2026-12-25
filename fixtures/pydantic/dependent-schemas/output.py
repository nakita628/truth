from typing import Any

from pydantic import MISSING, BaseModel, model_validator


class _DependentRequiredWithKind(BaseModel):
    feature: Any


class DependentRequired(BaseModel):
    kind: str | MISSING = MISSING
    feature: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_dependent_required(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        if "kind" in data:
            _DependentRequiredWithKind.model_validate(data)
        return data
