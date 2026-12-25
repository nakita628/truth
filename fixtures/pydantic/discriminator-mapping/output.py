from typing import Annotated, Literal

from pydantic import BaseModel, Field, StrictFloat


class Circle(BaseModel):
    kind: str
    radius: StrictFloat


class Square(BaseModel):
    kind: str
    side: StrictFloat


class ShapeCircle(Circle):
    kind: Literal["round"]


class ShapeSquare(Square):
    kind: Literal["square"]


Shape = Annotated[ShapeCircle | ShapeSquare, Field(discriminator="kind")]
