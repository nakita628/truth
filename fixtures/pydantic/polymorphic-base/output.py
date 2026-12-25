from typing import Annotated, Literal

from pydantic import MISSING, BaseModel, Field


class ConnectionBase(BaseModel):
    name: str | MISSING = MISSING
    type: Literal["Sample", "Kafka"] | MISSING = MISSING


class SampleConnection(ConnectionBase):
    type: Literal["Sample"]


class KafkaConnection(ConnectionBase):
    type: Literal["Kafka"]
    bootstrapServers: str | MISSING = MISSING


Connection = Annotated[SampleConnection | KafkaConnection, Field(discriminator="type")]

Connections = list[Connection]
