from pydantic import MISSING, BaseModel, StrictBool


class Filters(BaseModel):
    active: StrictBool | MISSING = MISSING
    fetch_connection_secrets: StrictBool | MISSING = MISSING
