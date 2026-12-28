import { scope } from 'arktype'

const types = scope({
  ColorSchema: "'red' | 'blue'",
  AnimalSchema: [
    { name: 'string', 'color?': 'ColorSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  ZooSchema: 'AnimalSchema[]',
  TownSchema: [
    { 'zoo?': 'ZooSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const AnimalSchema = types.AnimalSchema

export type Animal = typeof AnimalSchema.infer
