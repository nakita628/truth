from typing import Annotated

from pydantic import MISSING, BaseModel, Field, StrictInt


class Model(BaseModel):
    name: str | None
    count: Annotated[StrictInt, Field(ge=0)] | None | MISSING = MISSING
