from typing import Annotated, Literal

from pydantic import BaseModel, EmailStr, Field, StrictFloat, StrictInt


class OrderCustomer(BaseModel):
    name: Annotated[str, Field(min_length=1)]
    email: EmailStr


class OrderItemsItem(BaseModel):
    name: str
    price: Annotated[StrictFloat, Field(ge=0)]
    quantity: Annotated[StrictInt, Field(ge=1)]


class Order(BaseModel):
    id: StrictInt
    customer: OrderCustomer
    items: list[OrderItemsItem]
    status: Literal["pending", "confirmed", "shipped", "delivered"]
