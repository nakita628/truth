import * as z from 'zod'

export const BesideSchema = z.object({
  closed: z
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
        const Schema = z.object({ a: z.string().exactOptional() })
        return z.codec(
          z.any().check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const k of globalThis.Object.keys(o)) {
              if (!['b', 'a'].includes(k)) {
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
  either: z.xor([z.string(), z.number()], { error: 'a string or a number' }).exactOptional(),
  any: z.union([z.string(), z.boolean()], { error: 'a string or a boolean' }).exactOptional(),
})

export type Beside = z.infer<typeof BesideSchema>
