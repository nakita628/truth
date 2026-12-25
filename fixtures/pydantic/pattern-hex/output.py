from typing import Annotated

from pydantic import Field

Metadata = Annotated[str, Field(pattern=r"^[\x00-\x{FFFF}]*$")]
