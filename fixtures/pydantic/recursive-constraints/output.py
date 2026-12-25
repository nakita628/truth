from __future__ import annotations

from typing import Annotated, Any

from pydantic import (
    MISSING,
    BaseModel,
    BeforeValidator,
    Field,
    TypeAdapter,
    model_validator,
)
from typing_extensions import TypeAliasType

_groups_item_also = TypeAdapter(Annotated[list[Any], Field(min_length=1)])
_tree_children_item_size = TypeAdapter(Annotated[dict[str, Any], Field(min_length=1)])


class Tree(BaseModel):
    parent: Tree | None | MISSING = MISSING
    children: list[TreeChildrenItem] | MISSING = MISSING
    groups: Groups | MISSING = MISSING


class TreeChildrenItem(Tree):
    @model_validator(mode="before")
    @classmethod
    def _check_tree_children_item(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        _tree_children_item_size.validate_python(data)
        return data


Groups = TypeAliasType(
    "Groups",
    "list[Annotated[Groups, BeforeValidator(_groups_item_also.validate_python)]]",
)
