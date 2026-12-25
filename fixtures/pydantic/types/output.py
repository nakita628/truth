from typing import Any

from pydantic import MISSING, BaseModel, StrictBool, StrictFloat, StrictInt


class Types(BaseModel):
    string: str | MISSING = MISSING
    integer: StrictInt | MISSING = MISSING
    number: StrictFloat | MISSING = MISSING
    boolean: StrictBool | MISSING = MISSING
    array: list[Any] | MISSING = MISSING
    object: dict[str, Any] | MISSING = MISSING
    null: None | MISSING = MISSING
