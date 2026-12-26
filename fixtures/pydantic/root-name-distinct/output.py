from pydantic import MISSING, BaseModel


class Order(BaseModel):
    note: str | MISSING = MISSING


class Envelope(BaseModel):
    order: Order
