from typing import Annotated

from pydantic import Field, StrictInt

Bounded = Annotated[StrictInt, Field(ge=5)]
