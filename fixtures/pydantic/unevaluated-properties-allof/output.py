from pydantic import MISSING, BaseModel, ConfigDict, Field, StrictInt


class Base(BaseModel):
    meta: str | MISSING = MISSING


class Bucket(Base):
    model_config = ConfigDict(extra="allow")

    doc_count: StrictInt
    __pydantic_extra__: dict[str, Base] = Field(init=False)
