import * as z from 'zod'

export const Unevaluated = z.object({
  either: (() => {
    const Schema = z.xor([z.object({ a: z.string() }), z.object({ d: z.number() })])
    return z
      .unknown()
      .check((ctx) => {
        const o = ctx.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const [k, v] of globalThis.Object.entries(o)) {
          if (!['a', 'd'].includes(k)) {
            ctx.issues.push({
              code: 'custom',
              input: o,
              path: [k],
              message: `Unrecognized key: "${k}"`,
            })
          }
        }
      })
      .pipe(Schema)
  })().exactOptional(),
  mixed: (() => {
    const Schema = z.union([z.string(), z.object({ a: z.string().exactOptional() })])
    return z
      .unknown()
      .check((ctx) => {
        const o = ctx.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const [k, v] of globalThis.Object.entries(o)) {
          if (!['a'].includes(k)) {
            ctx.issues.push({
              code: 'custom',
              input: o,
              path: [k],
              message: `Unrecognized key: "${k}"`,
            })
          }
        }
      })
      .pipe(Schema)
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
        return z
          .unknown()
          .check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const [k, v] of globalThis.Object.entries(o)) {
              if (!['b', 'a', 'c'].includes(k)) {
                ctx.issues.push({
                  code: 'custom',
                  input: o,
                  path: [k],
                  message: `Unrecognized key: "${k}"`,
                })
              }
            }
          })
          .pipe(Schema)
      })(),
    )
    .exactOptional(),
})

export type Unevaluated = z.infer<typeof Unevaluated>
