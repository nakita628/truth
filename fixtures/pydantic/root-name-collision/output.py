from pydantic import MISSING, BaseModel


class Order(BaseModel):
    note: str | MISSING = MISSING


class OrderSchema(BaseModel):
    order: Order
