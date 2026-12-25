from typing import Annotated

from pydantic import MISSING, BaseModel, Field, StrictFloat


class Model(BaseModel):
    pair: Annotated[list[str], Field(min_length=2, max_length=2)]
    range: Annotated[list[StrictFloat], Field(min_length=1, max_length=3)] | MISSING = (
        MISSING
    )
