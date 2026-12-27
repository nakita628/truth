import * as z from 'zod'

export const UnevaluatedSchema = z.object({
  either: (() => {
    const Schema = z.xor([z.object({ a: z.string() }), z.object({ d: z.number() })])
    return z.codec(
      z.any().check((ctx) => {
        const o = ctx.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const k of globalThis.Object.keys(o)) {
          if (!['a', 'd'].includes(k)) {
            ctx.issues.push({ code: 'unrecognized_keys', keys: [k], input: { ...o }, path: [k] })
          }
        }
      }),
      Schema,
      { decode: (input) => input, encode: (output) => output },
    )
  })().exactOptional(),
  mixed: (() => {
    const Schema = z.union([z.string(), z.object({ a: z.string().exactOptional() })])
    return z.codec(
      z.any().check((ctx) => {
        const o = ctx.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const k of globalThis.Object.keys(o)) {
          if (!['a'].includes(k)) {
            ctx.issues.push({ code: 'unrecognized_keys', keys: [k], input: { ...o }, path: [k] })
          }
        }
      }),
      Schema,
      { decode: (input) => input, encode: (output) => output },
    )
  })().exactOptional(),
  beside: z
    .intersection(
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        z.array(z.any()),
        z.bigint(),
        z.looseObject({ b: z.string() }),
      ]),
      (() => {
        const Schema = z.xor([z.object({ a: z.string() }), z.object({ c: z.string() })])
        return z.codec(
          z.any().check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const k of globalThis.Object.keys(o)) {
              if (!['b', 'a', 'c'].includes(k)) {
                ctx.issues.push({
                  code: 'unrecognized_keys',
                  keys: [k],
                  input: { ...o },
                  path: [k],
                })
              }
            }
          }),
          Schema,
          { decode: (input) => input, encode: (output) => output },
        )
      })(),
    )
    .exactOptional(),
})

export type Unevaluated = z.infer<typeof UnevaluatedSchema>
