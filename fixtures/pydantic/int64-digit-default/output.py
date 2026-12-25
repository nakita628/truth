from typing import Annotated

from pydantic import MISSING, BaseModel, Field, StrictInt


class Digits(BaseModel):
    max: Annotated[
        StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)
    ] = 9223372036854775807
    ids: list[
        Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
    ] = [9223372036854775807, 1]
    over: (
        Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
        | MISSING
    ) = MISSING
    padded: Annotated[
        StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)
    ] = 9223372036854775807
    signed: Annotated[StrictInt, Field(ge=0, le=18446744073709551615)] = (
        18446744073709551615
    )
    whole: Annotated[
        StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)
    ] = 7
    negative: Annotated[StrictInt, Field(ge=0, le=18446744073709551615)] | MISSING = (
        MISSING
    )
    beyond: (
        Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
        | MISSING
    ) = MISSING
