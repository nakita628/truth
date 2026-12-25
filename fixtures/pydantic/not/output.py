from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import TypeAdapter

_is_not_string_not = TypeAdapter(str).validator.isinstance_python

NotString = Annotated[Any, Predicate(lambda v: not _is_not_string_not(v))]
