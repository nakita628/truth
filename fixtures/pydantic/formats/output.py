import datetime as dt
from ipaddress import IPv4Address, IPv6Address
from typing import Annotated, Literal
from uuid import UUID

from pydantic import (
    MISSING,
    AnyUrl,
    AwareDatetime,
    Base64Bytes,
    BaseModel,
    EmailStr,
    Field,
)


class Formats(BaseModel):
    date: dt.date | MISSING = MISSING
    date_time: AwareDatetime | MISSING = MISSING
    time: dt.time | MISSING = MISSING
    duration: dt.timedelta | MISSING = MISSING
    email: EmailStr | MISSING = MISSING
    idn_email: EmailStr | MISSING = MISSING
    uuid: UUID | MISSING = MISSING
    uri: AnyUrl | MISSING = MISSING
    uri_reference: str | MISSING = MISSING
    ipv4: IPv4Address | MISSING = MISSING
    ipv6: IPv6Address | MISSING = MISSING
    hostname: str | MISSING = MISSING
    byte: Base64Bytes | MISSING = MISSING
    binary: bytes | MISSING = MISSING
    password: str | MISSING = MISSING
    since: dt.date = Field(default="2026-01-01", validate_default=True)
    short: Annotated[EmailStr, Field(max_length=20)] | MISSING = MISSING
    listed: Literal["2026-01-01"] | MISSING = MISSING
    days: list[dt.date] | MISSING = MISSING
