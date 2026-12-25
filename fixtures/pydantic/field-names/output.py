from pydantic import MISSING, BaseModel, ConfigDict, Field, StrictBool, StrictInt


class FieldNames(BaseModel):
    model_config = ConfigDict(serialize_by_alias=True)

    class_: str = Field(alias="class")
    first_name_: str = Field(alias="first-name")
    first_name: str | MISSING = MISSING
    field_1st: str | MISSING = Field(default=MISSING, alias="1st")
    id: str | MISSING = Field(default=MISSING, alias="_id")
    ref: str | MISSING = Field(default=MISSING, alias="$ref")
    名前: str | MISSING = MISSING
    field: str | MISSING = Field(default=MISSING, alias="")
    schema_: str | MISSING = Field(default=MISSING, alias="schema")
    copy_: StrictBool | MISSING = Field(default=MISSING, alias="copy")
    model_config_: str | MISSING = Field(default=MISSING, alias="model_config")
    model_name: str | MISSING = MISSING
    str_: StrictInt | MISSING = Field(default=MISSING, alias="str")
    list_: list[str] | MISSING = Field(default=MISSING, alias="list")
    dict_: dict[str, str] | MISSING = Field(default=MISSING, alias="dict")
