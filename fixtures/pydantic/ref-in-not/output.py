from typing import Annotated, Any, Literal

from annotated_types import Predicate
from pydantic import MISSING, BaseModel, Field, TypeAdapter

Team = Literal["core", "docs"]

Short = Annotated[str, Field(max_length=2)]


class _TicketOwnerNot(BaseModel):
    team: Team


_is_ticket_owner_not = TypeAdapter(_TicketOwnerNot).validator.isinstance_python


class _TicketReviewerNot(BaseModel):
    team: Team


_is_ticket_reviewer_not = TypeAdapter(_TicketReviewerNot).validator.isinstance_python
_is_ticket_labels_not = TypeAdapter(
    Annotated[list[Short], Field(min_length=1)]
).validator.isinstance_python


class Ticket(BaseModel):
    owner: (
        Annotated[Any, Predicate(lambda v: not _is_ticket_owner_not(v))] | MISSING
    ) = MISSING
    reviewer: (
        Annotated[Any, Predicate(lambda v: not _is_ticket_reviewer_not(v))]
        | None
        | MISSING
    ) = MISSING
    title: Literal["it's open", "closed"] | MISSING = MISSING
    labels: (
        Annotated[list[str], Predicate(lambda v: not _is_ticket_labels_not(v))]
        | MISSING
    ) = MISSING
