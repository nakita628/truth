import * as z from 'zod'

const ConnectionBaseSchema = z.object({
  name: z.string().exactOptional(),
  type: z.enum(['Sample', 'Kafka']).exactOptional(),
})

const KafkaConnectionSchema = z.intersection(
  ConnectionBaseSchema,
  z.object({ bootstrapServers: z.string().exactOptional() }),
)

const SampleConnectionSchema = ConnectionBaseSchema

const ConnectionSchema = z.intersection(
  z.looseObject({
    name: z.string().exactOptional(),
    type: z.enum(['Sample', 'Kafka']).exactOptional(),
  }),
  z.xor([
    z.intersection(SampleConnectionSchema, z.object({ type: z.literal('Sample') })),
    z.intersection(KafkaConnectionSchema, z.object({ type: z.literal('Kafka') })),
  ]),
)

export const ConnectionsSchema = z.array(ConnectionSchema)

export type Connections = z.infer<typeof ConnectionsSchema>
