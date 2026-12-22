import * as v from 'valibot'

const ConnectionBaseSchema = v.object({
  name: v.exactOptional(v.string()),
  type: v.exactOptional(v.picklist(['Sample', 'Kafka'])),
})

const KafkaConnectionSchema = v.intersect([
  ConnectionBaseSchema,
  v.object({ bootstrapServers: v.exactOptional(v.string()) }),
])

const SampleConnectionSchema = ConnectionBaseSchema

const ConnectionSchema = v.intersect([
  v.looseObject({
    name: v.exactOptional(v.string()),
    type: v.exactOptional(v.picklist(['Sample', 'Kafka'])),
  }),
  v.union([
    v.intersect([SampleConnectionSchema, v.object({ type: v.literal('Sample') })]),
    v.intersect([KafkaConnectionSchema, v.object({ type: v.literal('Kafka') })]),
  ]),
])

export const ConnectionsSchema = v.array(ConnectionSchema)

export type Connections = v.InferOutput<typeof ConnectionsSchema>
