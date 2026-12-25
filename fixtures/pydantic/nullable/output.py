from typing import Literal

from pydantic import MISSING, BaseModel, StrictInt


class Owner(BaseModel):
    id: StrictInt | MISSING = MISSING


Name = str | None


class Nullable(BaseModel):
    name: str | None
    note: str | None | MISSING = MISSING
    owner: Owner | None
    backup: Owner | None | MISSING = MISSING
    either: Owner | None | MISSING = MISSING
    state: Literal["on", "off"] | None | MISSING = MISSING
    never: str | MISSING = MISSING
