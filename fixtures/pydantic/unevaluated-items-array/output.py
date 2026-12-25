from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, TypeAdapter


class OrderLinesItem(BaseModel):
    sku: str


_is_order_tagged_contains = TypeAdapter(str).validator.isinstance_python


class Order(BaseModel):
    lines: list[OrderLinesItem] | MISSING = MISSING
    none: Annotated[list[Any], Field(max_length=0)] | MISSING = MISSING
    closed: Annotated[list[Any], Field(max_length=0)] | MISSING = MISSING
    open: list[Any] | MISSING = MISSING
    tagged: (
        Annotated[
            list[Any], Predicate(lambda v: any(map(_is_order_tagged_contains, v)))
        ]
        | MISSING
    ) = MISSING
    evaluated: list[str] | MISSING = MISSING
