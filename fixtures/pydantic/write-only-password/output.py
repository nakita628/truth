from pydantic import MISSING, BaseModel, Field


class Account(BaseModel):
    name: str | MISSING = MISSING
    password: str | MISSING = Field(
        default=MISSING, json_schema_extra={"writeOnly": True}
    )
