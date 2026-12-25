import re
from typing import Annotated

from pydantic import MISSING, BaseModel, Field


class Patterns(BaseModel):
    action: Annotated[str, Field(pattern=r"(?i)^(pay|details)$")] | MISSING = MISSING
    text: Annotated[str, Field(pattern=r"(?s)^a.b$")] | MISSING = MISSING
    lines: Annotated[str, Field(pattern=r"(?im)^end$")] | MISSING = MISSING
    mime: (
        Annotated[str, Field(pattern=re.compile(r"^(?P<type>[a-z]+)/(?P=type)\Z"))]
        | MISSING
    ) = MISSING
    name: Annotated[str, Field(pattern=r"^([A-Za-z]|\p{IsLetter})*$")] | MISSING = (
        MISSING
    )
    script: Annotated[str, Field(pattern=r"^\p{IsLatin}+$")] | MISSING = MISSING
    printable: Annotated[str, Field(pattern=r"^[[:print:]]+$")] | MISSING = MISSING
    token: Annotated[str, Field(pattern=r"^[[:alnum:]_-]+$")] | MISSING = MISSING
    symbols: Annotated[str, Field(pattern=r"^[[:^alnum:]]+$")] | MISSING = MISSING
