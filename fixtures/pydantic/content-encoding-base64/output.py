from pydantic import MISSING, Base64Bytes, BaseModel


class ImageBag(BaseModel):
    image: Base64Bytes | MISSING = MISSING
