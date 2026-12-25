from typing import Annotated, Literal

from pydantic import BaseModel, Field


class Comparison(BaseModel):
    type: Literal["eq", "ne"]
    key: str


class Compound(BaseModel):
    type: Literal["and", "or"]


Filter = Annotated[Comparison | Compound, Field(discriminator="type")]
