import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../../parser/index.js'
import { typebox } from './typebox.js'

// `dependentSchemas` holds an object that has the key to a further schema (JSON Schema
// 2020-12 core §10.2.2.4). TypeBox checks the keyword, and the target left it out (#600).
describe('typebox dependentSchemas (#600)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      {
        type: 'object',
        properties: { method: { type: 'string' } },
        required: ['method'],
        dependentSchemas: {
          method: { properties: { card: { type: 'string' } }, required: ['card'] },
        },
      },
      'Type.Object({method:Type.String()},{dependentSchemas:{"method":Type.Object({card:Type.String()})}})',
    ],
    [
      {
        type: 'object',
        dependentSchemas: { a: { required: ['b'] } },
        'x-dependentSchemas-message': 'a needs b',
      },
      'Type.Object({},{dependentSchemas:{"a":Type.Unsafe<any>(Type.Union([Type.Object({b:Type.Any()}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown())]))},errorMessage:{dependentSchemas:"a needs b"}})',
    ],
  ])('typebox(%o) -> %s', (schema, expected) => {
    expect(typebox(schema)).toBe(expected)
  })
})
