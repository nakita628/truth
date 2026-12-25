from typing import Annotated

from pydantic import MISSING, BaseModel, ConfigDict, Field, StrictInt


class Beside(BaseModel):
    model_config = ConfigDict(serialize_by_alias=True)

    union: str | Annotated[StrictInt, Field(ge=5)] | MISSING = MISSING
    filled: StrictInt | str | MISSING = MISSING
    text: Annotated[str, Field(min_length=1)] | MISSING = MISSING
    list_: Annotated[list[StrictInt], Field(min_length=1)] | MISSING = Field(
        default=MISSING, alias="list"
    )
