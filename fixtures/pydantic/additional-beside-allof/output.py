from typing import Annotated, Any

from pydantic import (
    MISSING,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    StrictFloat,
    TypeAdapter,
)


class ClosedBox(BaseModel):
    model_config = ConfigDict(extra="forbid")

    a: str | MISSING = MISSING
    b: str | MISSING = MISSING


class ClosedEither(BaseModel):
    model_config = ConfigDict(extra="forbid")

    a: Any | MISSING = MISSING


class _ClosedEitherAnyOf2(BaseModel):
    a: StrictFloat | MISSING = MISSING


_closed_either_any_of = TypeAdapter(str | _ClosedEitherAnyOf2)


def _check_closed_either(data: Any) -> Any:
    _closed_either_any_of.validate_python(data)
    return data


class Closed(BaseModel):
    box: ClosedBox | MISSING = MISSING
    either: (
        Annotated[str | ClosedEither, BeforeValidator(_check_closed_either)] | MISSING
    ) = MISSING
    filled: Annotated[dict[str, Any], Field(max_length=0)] = {}
