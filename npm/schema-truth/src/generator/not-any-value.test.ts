import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/index.js'
import { effect } from './effect/schema/index.js'
import { typebox } from './typebox/schema/index.js'
import { valibot } from './valibot/schema/index.js'
import { zod } from './zod/schema/index.js'

type Generate = (schema: JSONSchema) => string

// A `not` of a schema that every value meets refuses every value, as the schema `false` does.
describe('a not of a schema that every value meets (#736)', () => {
  it.each<[string, Generate, string, string]>([
    ['zod', zod, 'z.never()', 'z.never({error:"gone"})'],
    ['valibot', valibot, 'v.never()', 'v.never("gone")'],
    ['effect', effect, 'Schema.Never', 'Schema.Never.annotate({message:"gone"})'],
    ['arktype', arktype, '"never"', 'type("never").describe("gone")'],
    ['typebox', typebox, 'Type.Never()', 'Type.Never({errorMessage:"gone"})'],
  ])('%s', (_, generate, expected, withMessage) => {
    expect(generate({ not: {} })).toBe(expected)
    expect(generate({ type: 'string', not: { description: 'any' } })).toBe(expected)
    expect(generate({ not: {}, 'x-not-message': 'gone' })).toBe(withMessage)
    expect(generate({ not: {}, 'x-error-message': 'gone' })).toBe(withMessage)
  })
})
