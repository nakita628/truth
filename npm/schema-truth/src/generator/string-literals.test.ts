import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

const GENERATORS = { arktype, effect, valibot, zod }

// Each character that ends a string literal early: both quotes, a line break, and a backslash
// at the end.
const TEXT = `it's "a"\n\\`

function tagged(value: string): JSONSchema {
  return { type: 'object', properties: { [TEXT]: { const: value } }, required: [TEXT] }
}

// A string of the input is a string literal of the same value in the code. One that ended its
// literal early left the rest of itself to be read as code (#827).
describe('a string of the input stays inside its literal (#827)', () => {
  it.concurrent.each<[keyof typeof GENERATORS, JSONSchema, string]>([
    ['zod', { enum: [TEXT] }, String.raw`z.literal("it's \"a\"\n\\")`],
    ['zod', { enum: [TEXT, 1] }, String.raw`z.union([z.literal("it's \"a\"\n\\"),z.literal(1)])`],
    ['zod', { enum: [[TEXT]] }, String.raw`z.tuple([z.literal("it's \"a\"\n\\")])`],
    ['zod', { enum: [{ a: TEXT }] }, String.raw`z.strictObject({a:z.literal("it's \"a\"\n\\")})`],
    ['valibot', { enum: [TEXT] }, String.raw`v.literal("it's \"a\"\n\\")`],
    [
      'valibot',
      { enum: [TEXT, 1] },
      String.raw`v.union([v.literal("it's \"a\"\n\\"),v.literal(1)])`,
    ],
    ['effect', { enum: [TEXT] }, String.raw`Schema.Literal("it's \"a\"\n\\")`],
    ['effect', { enum: [TEXT, 'b'] }, String.raw`Schema.Literals(["it's \"a\"\n\\","b"])`],
    ['arktype', { enum: [TEXT, 'b'] }, String.raw`type.enumerated("it's \"a\"\n\\","b")`],
    // The string DSL holds a line break as it is, so the member stays in the union.
    ['arktype', { enum: ['a\nb'] }, String.raw`"'a\nb'"`],
    ['arktype', { enum: ['a\nb', 'c'] }, String.raw`"'a\nb' | 'c'"`],
  ])('%s: the enum %j → %s', (library, schema, expected) => {
    expect(GENERATORS[library](schema)).toBe(expected)
  })

  it.concurrent.each<[keyof typeof GENERATORS, string, string]>([
    ['zod', TEXT, String.raw`z.literal("it's \"a\"\n\\")`],
    ['valibot', TEXT, String.raw`v.literal("it's \"a\"\n\\")`],
    ['effect', TEXT, String.raw`Schema.Literal("it's \"a\"\n\\")`],
    ['arktype', TEXT, String.raw`type.unit("it's \"a\"\n\\")`],
    ['arktype', 'a\nb', String.raw`"'a\nb'"`],
  ])('%s: the const %j → %s', (library, value, expected) => {
    expect(GENERATORS[library]({ const: value })).toBe(expected)
  })

  it.concurrent.each<[keyof typeof GENERATORS, string]>([
    ['zod', String.raw`z.string().brand<"it's \"a\"\n\\">()`],
    ['valibot', String.raw`v.pipe(v.string(),v.brand("it's \"a\"\n\\"))`],
    ['effect', String.raw`Schema.String.pipe(Schema.brand("it's \"a\"\n\\"))`],
    ['arktype', String.raw`type("string").brand("it's \"a\"\n\\")`],
  ])('%s: the x-brand → %s', (library, expected) => {
    expect(GENERATORS[library]({ type: 'string', 'x-brand': TEXT })).toBe(expected)
  })

  it.concurrent.each<[keyof typeof GENERATORS, string]>([
    [
      'zod',
      String.raw`z.discriminatedUnion("it's \"a\"\n\\",[z.object({"it's \"a\"\n\\":z.literal("a")}),z.object({"it's \"a\"\n\\":z.literal("b")})])`,
    ],
    [
      'valibot',
      String.raw`v.variant("it's \"a\"\n\\",[v.object({"it's \"a\"\n\\":v.literal("a")}),v.object({"it's \"a\"\n\\":v.literal("b")})])`,
    ],
  ])('%s: the discriminator name → %s', (library, expected) => {
    expect(
      GENERATORS[library]({
        oneOf: [tagged('a'), tagged('b')],
        discriminator: { propertyName: TEXT },
      }),
    ).toBe(expected)
  })
})
