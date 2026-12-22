import { scope } from 'arktype'

const types = scope({
  ConnectionBaseSchema: [
    { 'name?': 'string', 'type?': "'Sample' | 'Kafka'" },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  KafkaConnectionSchema: [
    'ConnectionBaseSchema',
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
  SampleConnectionSchema: 'ConnectionBaseSchema',
  ConnectionSchema: [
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
      ['SampleConnectionSchema', '&', { type: "'Sample'" }],
      '|',
      ['KafkaConnectionSchema', '&', { type: "'Kafka'" }],
    ],
  ],
  ConnectionsSchema: 'ConnectionSchema[]',
}).export()

export const ConnectionsSchema = types.ConnectionsSchema

export type Connections = typeof ConnectionsSchema.infer
