from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, ConfigDict

Retired = Annotated[Any, Predicate(lambda v: False)]


class Order(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str
    legacyId: MISSING = MISSING
    coupon: Retired | MISSING = MISSING
