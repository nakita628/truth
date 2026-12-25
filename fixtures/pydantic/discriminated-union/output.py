from typing import Annotated, Literal

from pydantic import BaseModel, Field, StrictBool


class AnimalCat(BaseModel):
    kind: Literal["cat"]
    meow: StrictBool


class AnimalDog(BaseModel):
    kind: Literal["dog"]
    bark: StrictBool


Animal = Annotated[AnimalCat | AnimalDog, Field(discriminator="kind")]
