import { describe, expect, it } from 'vite-plus/test'

import { arktype } from './arktype/arktype.js'
import { effect } from './effect/effect.js'
import { typebox } from './typebox/typebox.js'
import { valibot } from './valibot/valibot.js'
import { zod } from './zod/zod.js'

// Keywords that read an object's keys, with no `type`, hold only when the value is an
// object; they compiled to "any value" before (#170).
describe('an untyped node of object keywords is an object check (#170)', () => {
  it.each([
    ['zod', zod, "typeof val!=='object'||val===null||Array.isArray(val)||"],
    ['valibot', valibot, "typeof input!=='object'||input===null||Array.isArray(input)||"],
    ['effect', effect, "typeof input!=='object'||input===null||Array.isArray(input)||"],
    ['arktype', arktype, "typeof data !== 'object' || data === null || Array.isArray(data) ||"],
    ['typebox', typebox, 'Type.Unsafe<unknown>({"required":["b"]})'],
  ] as const)('%s', (_, generate, expected) => {
    expect(generate({ required: ['b'] })).toContain(expected)
  })

  it('typebox: an open object with no properties keeps its key keywords', () => {
    expect(typebox({ type: 'object', additionalProperties: true, minProperties: 2 })).toBe(
      'Type.Object({},{minProperties:2})',
    )
  })
})
