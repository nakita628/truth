import * as z from 'zod'

export const ClosedSchema = z.object({
  box: z
    .intersection(
      z.intersection(
        z.union([
          z.string(),
          z.number(),
          z.boolean(),
          z.null(),
          z.array(z.any()),
          z.bigint(),
          z.looseObject({ a: z.any().exactOptional(), b: z.any().exactOptional() }),
        ]),
        z.intersection(
          z.object({ a: z.string().exactOptional() }),
          z.object({ b: z.string().exactOptional() }),
        ),
      ),
      (() => {
        const Schema = z.union([
          z
            .any()
            .refine(
              (val) => typeof val !== 'object' || val === null || globalThis.Array.isArray(val),
            ),
          z.object({}),
        ])
        return z.codec(
          z.any().check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const k of globalThis.Object.keys(o)) {
              if (!['a', 'b'].includes(k)) {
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
  either: z
    .intersection(
      z.intersection(
        z.union([
          z.string(),
          z.number(),
          z.boolean(),
          z.null(),
          z.array(z.any()),
          z.bigint(),
          z.looseObject({ a: z.any().exactOptional() }),
        ]),
        z.union([z.string(), z.object({ a: z.number().exactOptional() })]),
      ),
      (() => {
        const Schema = z.union([
          z
            .any()
            .refine(
              (val) => typeof val !== 'object' || val === null || globalThis.Array.isArray(val),
            ),
          z.object({}),
        ])
        return z.codec(
          z.any().check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const k of globalThis.Object.keys(o)) {
              if (!['a'].includes(k)) {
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
  filled: z
    .intersection(
      z.object({}),
      (() => {
        const Schema = z.union([
          z
            .any()
            .refine(
              (val) => typeof val !== 'object' || val === null || globalThis.Array.isArray(val),
            ),
          z.object({}),
        ])
        return z.codec(
          z.any().check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const k of globalThis.Object.keys(o)) {
              ctx.issues.push({ code: 'unrecognized_keys', keys: [k], input: { ...o }, path: [k] })
            }
          }),
          Schema,
          { decode: (input) => input, encode: (output) => output },
        )
      })(),
    )
    .default({}),
})

export type Closed = z.infer<typeof ClosedSchema>
