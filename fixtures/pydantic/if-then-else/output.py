from typing import Annotated, Any, Literal

from pydantic import MISSING, BaseModel, ConfigDict, Field, TypeAdapter, model_validator


class _AddressThen(BaseModel):
    postalCode: Annotated[str, Field(pattern=r"^[0-9]{3}-[0-9]{4}$")]


class _AddressIf(BaseModel):
    country: Literal["JP"] | MISSING = MISSING


_is_address_if = TypeAdapter(_AddressIf).validator.isinstance_python


class Address(BaseModel):
    model_config = ConfigDict(extra="allow")

    country: str | MISSING = MISSING

    @model_validator(mode="before")
    @classmethod
    def _check_address(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        if _is_address_if(data):
            _AddressThen.model_validate(data)
        return data
