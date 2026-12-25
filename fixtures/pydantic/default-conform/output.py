from typing import Literal

from pydantic import MISSING, BaseModel, StrictFloat, StrictInt

Precision = StrictFloat

Mode = Literal["coerce", "ignore_malformed", "strict"]


class Settings(BaseModel):
    precision: Precision = 7
    mode: Mode | MISSING = MISSING
    fallbackMode: Mode = "coerce"
    ratio: StrictFloat = 0.5
    count: StrictInt | None | MISSING = MISSING
    attachments: Literal["cover"] | MISSING = MISSING
