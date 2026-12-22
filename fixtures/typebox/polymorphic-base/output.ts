import { Type, type Static } from 'typebox'

const ConnectionBaseSchema = Type.Object({
  name: Type.Optional(Type.String()),
  type: Type.Optional(Type.Union([Type.Literal('Sample'), Type.Literal('Kafka')])),
})

const KafkaConnectionSchema = Type.Intersect([
  ConnectionBaseSchema,
  Type.Object({ bootstrapServers: Type.Optional(Type.String()) }),
])

const SampleConnectionSchema = ConnectionBaseSchema

const ConnectionSchema = Type.Intersect([
  Type.Object({
    name: Type.Optional(Type.String()),
    type: Type.Optional(Type.Union([Type.Literal('Sample'), Type.Literal('Kafka')])),
  }),
  Type.Union([
    Type.Intersect([SampleConnectionSchema, Type.Object({ type: Type.Literal('Sample') })]),
    Type.Intersect([KafkaConnectionSchema, Type.Object({ type: Type.Literal('Kafka') })]),
  ]),
])

export const ConnectionsSchema = Type.Array(ConnectionSchema)

export type Connections = Static<typeof ConnectionsSchema>
