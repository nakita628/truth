import { scope } from 'arktype'

const types = scope({
  ConnectionBase: [
    { 'name?': 'string', 'type?': "'Sample' | 'Kafka'" },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  KafkaConnection: [
    'ConnectionBase',
    '&',
    [
      { 'bootstrapServers?': 'string' },
      '&',
      [
        'object',
        ':',
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ],
    ],
  ],
  SampleConnection: 'ConnectionBase',
  Connection: [
    [
      { 'name?': 'string', 'type?': "'Sample' | 'Kafka'" },
      '&',
      [
        'object',
        ':',
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ],
    ],
    '&',
    [
      ['SampleConnection', '&', { type: "'Sample'" }],
      '|',
      ['KafkaConnection', '&', { type: "'Kafka'" }],
    ],
  ],
  Connections: 'Connection[]',
}).export()

export const Connections = types.Connections

export type Connections = typeof Connections.infer
