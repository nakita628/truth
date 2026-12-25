from pydantic import StrictBool, StrictFloat
from typing_extensions import TypeAliasType

Json = TypeAliasType(
    "Json", "str | StrictFloat | StrictBool | list[Json] | dict[str, Json] | None"
)
