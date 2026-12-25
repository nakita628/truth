from typing import Annotated

from pydantic import MISSING, BaseModel, Field, StrictInt


class IdsRowsItem(BaseModel):
    id: (
        Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
        | MISSING
    ) = MISSING


class Ids(BaseModel):
    ids: list[
        Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
    ] = [4, 5]
    nullable: (
        list[
            Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
        ]
        | None
    ) = [7]
    rows: list[IdsRowsItem] = Field(default=[{"id": 1}], validate_default=True)
