from typing import Annotated

from pydantic import BaseModel, Field, StrictInt

List = Annotated[list[StrictInt], Field(max_length=3)]

Count = Annotated[StrictInt, Field(ge=1)]


class Batch(BaseModel):
    ids: list[Annotated[StrictInt, Field(ge=1)]] = Field(
        default=[1], max_length=3, description="The ids to read"
    )
