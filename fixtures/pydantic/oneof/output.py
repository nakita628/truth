from typing import Annotated, Literal

from pydantic import BaseModel, Field, StrictFloat


class ShapeCircle(BaseModel):
    kind: Literal["circle"]
    radius: StrictFloat


class ShapeRectangle(BaseModel):
    kind: Literal["rectangle"]
    width: StrictFloat
    height: StrictFloat


Shape = Annotated[ShapeCircle | ShapeRectangle, Field(discriminator="kind")]
