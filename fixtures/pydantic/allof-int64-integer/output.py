from typing import Annotated

from pydantic import MISSING, BaseModel, Field, StrictInt

Int64 = Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]


class Amounts(BaseModel):
    inline: Annotated[StrictInt, Field(ge=0, le=9223372036854775807)] = 3
    ref: Annotated[StrictInt, Field(ge=0, le=9223372036854775807)] | MISSING = MISSING
    plain: (
        Annotated[StrictInt, Field(ge=-9223372036854775808, le=9223372036854775807)]
        | MISSING
    ) = MISSING
