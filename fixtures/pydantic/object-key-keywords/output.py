from typing import Annotated, Any

from pydantic import MISSING, BaseModel, BeforeValidator, Field


class _KeyChecksDepWithA(BaseModel):
    b: Any


def _check_key_checks_dep(data: Any) -> Any:
    if not isinstance(data, dict):
        return data
    if "a" in data:
        _KeyChecksDepWithA.model_validate(data)
    return data


class KeyChecks(BaseModel):
    counted: Annotated[dict[str, Any], Field(min_length=2)] | MISSING = MISSING
    loose: Annotated[dict[str, Any], Field(max_length=1)] | MISSING = MISSING
    dep: Annotated[dict[str, Any], BeforeValidator(_check_key_checks_dep)] | MISSING = (
        MISSING
    )
    open: dict[str, Any] | MISSING = MISSING
    strings: Annotated[dict[str, str], Field(min_length=1)] | MISSING = MISSING
    letters: dict[Annotated[str, Field(pattern=r"^\p{L}+$")], str] | MISSING = MISSING
