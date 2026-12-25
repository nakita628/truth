from pydantic import MISSING, BaseModel, ConfigDict, EmailStr, Field, StrictInt


class User(BaseModel):
    """A user account"""

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [{"id": 1, "email": "a@b.com"}],
            "externalDocs": {"url": "https://example.com/users"},
        }
    )

    id: StrictInt = Field(description="unique id", json_schema_extra={"readOnly": True})
    email: EmailStr = Field(
        description="email address", examples=["a@b.com", "c@d.com"]
    )
    role: str | MISSING = Field(
        default=MISSING, description="legacy role", deprecated=True
    )
