from typing import Annotated

from pydantic import MISSING, BaseModel, Field, StrictFloat, StrictInt


class Limits(BaseModel):
    int32: Annotated[StrictInt, Field(ge=-2147483648, le=2147483647)] | MISSING = (
        MISSING
    )
    uint32: Annotated[StrictInt, Field(ge=1, le=4294967295)] | MISSING = MISSING
    int64: Annotated[StrictInt, Field(ge=-9223372036854775808, le=100)] | MISSING = (
        MISSING
    )
    float: Annotated[StrictFloat, Field(gt=0)] | MISSING = MISSING
    double: Annotated[StrictFloat, Field(gt=0, le=1)] | MISSING = MISSING
    step: Annotated[StrictFloat, Field(multiple_of=0.01)] | MISSING = MISSING
    even: Annotated[StrictInt, Field(ge=1, multiple_of=2)] | MISSING = MISSING
    ratio: Annotated[StrictFloat, Field(ge=-1.5, le=1000.0)] = 1.0
