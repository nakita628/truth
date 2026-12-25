from typing import Annotated, Literal

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, TypeAdapter

_is_model_review_target1_not = TypeAdapter(
    Annotated[str, Field(pattern=r"[^A-Za-z0-9_]")]
).validator.isinstance_python
_is_model_id_not = TypeAdapter(Literal["root"]).validator.isinstance_python


class Model(BaseModel):
    review_target: (
        Annotated[
            str,
            Field(min_length=1, max_length=96),
            Predicate(lambda v: not _is_model_review_target1_not(v)),
        ]
        | None
        | MISSING
    ) = MISSING
    id: Annotated[str | None, Predicate(lambda v: not _is_model_id_not(v))]
