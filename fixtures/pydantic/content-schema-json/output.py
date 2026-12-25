from pydantic import MISSING, Base64Bytes, BaseModel


class StyleBag(BaseModel):
    style: Base64Bytes | MISSING = MISSING
