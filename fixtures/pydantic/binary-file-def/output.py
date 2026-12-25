from pydantic import MISSING, BaseModel


class File(BaseModel):
    name: str | MISSING = MISSING


class Upload(BaseModel):
    blob: bytes | MISSING = MISSING
    meta: File | MISSING = MISSING
