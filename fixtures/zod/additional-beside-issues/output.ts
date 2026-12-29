import * as z from 'zod'

export const ExtrasSchema = z.object({
  held: z
    .intersection(
      z.intersection(
        z.looseObject({ k: z.string().exactOptional() }),
        z.xor([z.object({ k: z.literal('x') }), z.object({ k: z.literal('y') })]),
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
        return z
          .unknown()
          .check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const [k, v] of globalThis.Object.entries(o)) {
              if (!['k'].includes(k)) {
                const result = z.int({ error: 'an integer' }).safeParse(v)
                if (!result.success) {
                  for (const issue of result.error.issues) {
                    ctx.issues.push({
                      code: 'custom',
                      input: v,
                      path: [k, ...issue.path],
                      message: issue.message,
                    })
                  }
                }
              }
            }
          })
          .pipe(Schema)
      })(),
    )
    .exactOptional(),
  closed: z
    .intersection(
      z.intersection(
        z.looseObject({ k: z.string().exactOptional() }),
        z.xor([z.object({ k: z.literal('x') }), z.object({ k: z.literal('y') })], {
          error: 'not this shape',
        }),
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
        return z
          .unknown()
          .check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const k of globalThis.Object.keys(o)) {
              if (!['k'].includes(k)) {
                ctx.issues.push({ code: 'custom', input: o, path: [k], message: 'not this shape' })
              }
            }
          })
          .pipe(Schema)
      })(),
    )
    .exactOptional(),
  named: z
    .intersection(
      z.intersection(
        z.looseObject({ k: z.string().exactOptional() }),
        z.union(
          [
            z.any().check((ctx) => {
              const val = ctx.value
              if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
              const result = z
                .looseObject({})
                .refine((val) => ['k'].every((key) => globalThis.Object.hasOwn(val, key)))
                .safeParse(val)
              if (!result.success) {
                for (const issue of result.error.issues) {
                  ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                }
              }
            }),
            z.any().check((ctx) => {
              const val = ctx.value
              if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
              const result = z
                .looseObject({})
                .refine((val) => ['j'].every((key) => globalThis.Object.hasOwn(val, key)))
                .safeParse(val)
              if (!result.success) {
                for (const issue of result.error.issues) {
                  ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                }
              }
            }),
          ],
          { error: 'not this shape' },
        ) as z.ZodType<unknown>,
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
        return z
          .unknown()
          .check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const [k, v] of globalThis.Object.entries(o)) {
              if (!['k'].includes(k)) {
                const result = z.int().safeParse(v)
                if (!result.success) {
                  for (const issue of result.error.issues) {
                    ctx.issues.push({
                      code: 'custom',
                      input: v,
                      path: [k, ...issue.path],
                      message: 'extras are integers',
                    })
                  }
                }
              }
            }
          })
          .pipe(Schema)
      })(),
    )
    .exactOptional(),
  untyped: z
    .intersection(
      z.intersection(
        z.union([
          z.string(),
          z.number(),
          z.boolean(),
          z.null(),
          z.array(z.any()),
          z.bigint(),
          z.looseObject({ k: z.string().exactOptional() }),
        ]),
        z.union([z.string(), z.object({})]),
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
              if (!['k'].includes(k)) {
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

export type Extras = z.infer<typeof ExtrasSchema>
