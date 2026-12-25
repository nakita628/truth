import re
from typing import Annotated, Any

from pydantic import BeforeValidator, StrictInt, TypeAdapter

_pattern_bag_pattern = TypeAdapter(dict[str, str])
_pattern_bag_pattern2 = TypeAdapter(dict[str, StrictInt])


def _check_pattern_bag(data: Any) -> Any:
    if not isinstance(data, dict):
        return data
    _pattern_bag_pattern.validate_python(
        {k: v for k, v in data.items() if re.search(r"^S:", k)}
    )
    _pattern_bag_pattern2.validate_python(
        {k: v for k, v in data.items() if re.search(r"^I:", k)}
    )
    return data


PatternBag = Annotated[dict[str, Any], BeforeValidator(_check_pattern_bag)]
