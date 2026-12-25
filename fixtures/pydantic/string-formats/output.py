import datetime as dt
from typing import Annotated, Literal

from pydantic import MISSING, AwareDatetime, BaseModel, EmailStr, Field, StrictInt


class Formats(BaseModel):
    id: Annotated[StrictInt, Field(ge=0, le=9223372036854775807)] | MISSING = MISSING
    size: Annotated[StrictInt, Field(ge=0, le=18446744073709551615)] | MISSING = MISSING
    kind: Literal[1, 2] | MISSING = MISSING
    at: AwareDatetime | MISSING = MISSING
    time: dt.time | MISSING = MISSING
    guid: str | MISSING = MISSING
    site: str | MISSING = MISSING
    card: str | MISSING = MISSING
    iban: str | MISSING = MISSING
    currency: str | MISSING = MISSING
    slug: str | MISSING = MISSING
    email: EmailStr | MISSING = MISSING
