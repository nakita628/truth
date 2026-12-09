import * as v from 'valibot'

type _Connections = _Connection[]

type _ConnectionBase = { name?: string; type?: 'Sample' | 'Kafka' }

type _KafkaConnection = _ConnectionBase & { bootstrapServers?: string }

type _SampleConnection = _ConnectionBase

type _Connection = _SampleConnection | _KafkaConnection

const ConnectionBase: v.GenericSchema<unknown, _ConnectionBase> = v.object({
  name: v.exactOptional(v.string()),
  type: v.exactOptional(v.picklist(['Sample', 'Kafka'])),
})

const KafkaConnection: v.GenericSchema<unknown, _KafkaConnection> = v.intersect([
  v.lazy(() => ConnectionBase),
  v.object({ bootstrapServers: v.exactOptional(v.string()) }),
])

const SampleConnection: v.GenericSchema<unknown, _SampleConnection> = v.lazy(() => ConnectionBase)

const Connection: v.GenericSchema<unknown, _Connection> = v.intersect([
  v.looseObject({
    name: v.exactOptional(v.string()),
    type: v.exactOptional(v.picklist(['Sample', 'Kafka'])),
  }),
  v.union([
    v.intersect([v.lazy(() => SampleConnection), v.object({ type: v.literal('Sample') })]),
    v.intersect([v.lazy(() => KafkaConnection), v.object({ type: v.literal('Kafka') })]),
  ]),
])

export const Connections: v.GenericSchema<unknown, _Connections> = v.array(v.lazy(() => Connection))

export type ConnectionsOutput = v.InferOutput<typeof Connections>
