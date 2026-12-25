import datetime as dt
from typing import Annotated

from pydantic import MISSING, BaseModel, ConfigDict, Field, StrictFloat, StrictInt


class LineItem(BaseModel):
    sku: str | MISSING = MISSING


class LineItem2(BaseModel):
    id: StrictInt | MISSING = MISSING


Field_ = Annotated[str, Field(min_length=1)]

Date = dt.date


class BaseModel_(BaseModel):
    on: Date | MISSING = MISSING


List = list[str]

Model3dPoint = Annotated[list[StrictFloat], Field(min_length=3, max_length=3)]

None_ = None


class Any_(BaseModel):
    model_config = ConfigDict(serialize_by_alias=True)

    item: LineItem | MISSING = MISSING
    other: LineItem2 | MISSING = MISSING
    field: Field_ | MISSING = MISSING
    model: BaseModel_ | MISSING = MISSING
    list_: List | MISSING = Field(default=MISSING, alias="list")
    first: Model3dPoint | MISSING = MISSING
    none: None | MISSING = MISSING
    date: Date | MISSING = MISSING
