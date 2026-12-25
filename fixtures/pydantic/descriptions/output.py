from typing import Annotated, Literal

from pydantic import MISSING, BaseModel, ConfigDict, Field


class Author(BaseModel):
    """Someone who writes " """

    model_config = ConfigDict(json_schema_extra={"examples": [{"name": "Ada"}]})

    name: str | MISSING = MISSING


State = Annotated[Literal["draft", "live"], Field(description="Where it stands")]


class Article(BaseModel):
    """An article.

    Its body is Markdown, with "quotes" and a \\ in it.
    """

    title: str = Field(description="Shown in the list", examples=["Hello"])
    slug: str | MISSING = Field(
        default=MISSING, description='Ends in a "quote"', deprecated=True
    )
    author: Author | MISSING = Field(default=MISSING, description="Who wrote it")
    state: State | MISSING = MISSING
