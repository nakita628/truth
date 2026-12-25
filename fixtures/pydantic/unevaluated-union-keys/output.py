import re
from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import (
    MISSING,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    StrictFloat,
    TypeAdapter,
    model_validator,
)


class UnionKeysMixedBase(BaseModel):
    b: StrictFloat


class UnionKeysMixed2(UnionKeysMixedBase):
    model_config = ConfigDict(extra="forbid")

    a: str | MISSING = MISSING


_union_keys_patterned1_pattern = TypeAdapter(dict[str, str])
_union_keys_patterned1_known = {"a"}


class _UnionKeysPatterned1Others(BaseModel):
    model_config = ConfigDict(extra="forbid")


class UnionKeysPatterned1(BaseModel):
    model_config = ConfigDict(extra="allow")

    a: str

    @model_validator(mode="before")
    @classmethod
    def _check_union_keys_patterned1(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _union_keys_patterned1_pattern.validate_python(
            {k: v for k, v in data.items() if re.search(r"^x", k)}
        )
        _UnionKeysPatterned1Others.model_validate(
            {
                k: v
                for k, v in data.items()
                if k not in _union_keys_patterned1_known and not re.search(r"^x", k)
            }
        )
        return data


_union_keys_patterned2_pattern = TypeAdapter(dict[str, str])
_union_keys_patterned2_known = {"d"}


class _UnionKeysPatterned2Others(BaseModel):
    model_config = ConfigDict(extra="forbid")


class UnionKeysPatterned2(BaseModel):
    model_config = ConfigDict(extra="allow")

    d: StrictFloat

    @model_validator(mode="before")
    @classmethod
    def _check_union_keys_patterned2(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _union_keys_patterned2_pattern.validate_python(
            {k: v for k, v in data.items() if re.search(r"^x", k)}
        )
        _UnionKeysPatterned2Others.model_validate(
            {
                k: v
                for k, v in data.items()
                if k not in _union_keys_patterned2_known and not re.search(r"^x", k)
            }
        )
        return data


_union_keys_patterned_branches = [
    TypeAdapter(UnionKeysPatterned1).validator.isinstance_python,
    TypeAdapter(UnionKeysPatterned2).validator.isinstance_python,
]
_union_keys_patterned_rules = TypeAdapter(
    Annotated[
        Any,
        Predicate(
            lambda v: sum(accepts(v) for accepts in _union_keys_patterned_branches) == 1
        ),
    ]
)


class UnionKeys(BaseModel):
    mixed: str | UnionKeysMixed2 | MISSING = MISSING
    patterned: (
        Annotated[
            UnionKeysPatterned1 | UnionKeysPatterned2,
            BeforeValidator(_union_keys_patterned_rules.validate_python),
        ]
        | MISSING
    ) = MISSING
