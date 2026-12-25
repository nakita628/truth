from pydantic import BaseModel, StrictFloat


class Combined(BaseModel):
    name: str
    age: StrictFloat
