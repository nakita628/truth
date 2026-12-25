from typing import Literal

from pydantic import MISSING, BaseModel


class Model(BaseModel):
    finish_reason: Literal["stop", "length"] | None
    status: Literal["active", "inactive"] | None | MISSING = MISSING
