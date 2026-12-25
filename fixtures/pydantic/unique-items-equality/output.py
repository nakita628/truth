from typing import Annotated, Any

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, BeforeValidator, StrictInt, TypeAdapter


class BatchLinesItem(BaseModel):
    sku: str
    qty: StrictInt


_batch_lines_rules = TypeAdapter(
    Annotated[
        Any,
        Predicate(
            lambda v: (
                not isinstance(v, list) or all(x not in v[:i] for i, x in enumerate(v))
            )
        ),
    ]
)


class BatchDefaultsItem(BaseModel):
    qty: StrictInt = 1


_batch_defaults_rules = TypeAdapter(
    Annotated[
        Any,
        Predicate(
            lambda v: (
                not isinstance(v, list) or all(x not in v[:i] for i, x in enumerate(v))
            )
        ),
    ]
)


class Batch(BaseModel):
    lines: (
        Annotated[
            list[BatchLinesItem], BeforeValidator(_batch_lines_rules.validate_python)
        ]
        | MISSING
    ) = MISSING
    grid: (
        Annotated[
            list[list[StrictInt]],
            Predicate(lambda v: all(x not in v[:i] for i, x in enumerate(v))),
        ]
        | MISSING
    ) = MISSING
    anything: (
        Annotated[
            list[Any], Predicate(lambda v: all(x not in v[:i] for i, x in enumerate(v)))
        ]
        | MISSING
    ) = MISSING
    defaults: (
        Annotated[
            list[BatchDefaultsItem],
            BeforeValidator(_batch_defaults_rules.validate_python),
        ]
        | MISSING
    ) = MISSING
    tags: Annotated[list[str], Predicate(lambda v: len(set(v)) == len(v))] | MISSING = (
        MISSING
    )
