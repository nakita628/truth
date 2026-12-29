import * as z from 'zod'

type Code = unknown

const CodeSchema: z.ZodType<Code> = z.any().check((ctx) => {
  const val = ctx.value
  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
  const result = z
    .looseObject({})
    .refine((val) => ['code'].every((key) => globalThis.Object.hasOwn(val, key)))
    .safeParse(val)
  if (!result.success) {
    for (const issue of result.error.issues) {
      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
    }
  }
})

const SeqSchema = z.object({
  seq: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .exactOptional(),
})

export type RequestType = {
  first?: { seq?: bigint }
  last?: { seq?: bigint }
  named?: z.infer<typeof SeqSchema> & Code
  either?: { seq?: bigint } & (unknown | unknown)
}

export const RequestSchema: z.ZodType<RequestType> = z.object({
  first: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              !z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
                  const result = z
                    .looseObject({})
                    .refine((val) => ['code'].every((key) => globalThis.Object.hasOwn(val, key)))
                    .safeParse(val)
                  if (!result.success) {
                    for (const issue of result.error.issues) {
                      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                    }
                  }
                })
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(
      z.intersection(
        z.object({
          seq: z
            .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
            .transform((val) => globalThis.BigInt(val))
            .pipe(z.int64())
            .exactOptional(),
        }),
        z.object({ code: z.any().exactOptional() }),
      ),
    )
    .exactOptional(),
  last: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              !z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
                  const result = z
                    .looseObject({})
                    .refine((val) => ['code'].every((key) => globalThis.Object.hasOwn(val, key)))
                    .safeParse(val)
                  if (!result.success) {
                    for (const issue of result.error.issues) {
                      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                    }
                  }
                })
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(
      z.intersection(
        z.object({
          seq: z
            .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
            .transform((val) => globalThis.BigInt(val))
            .pipe(z.int64())
            .exactOptional(),
        }),
        z.object({ code: z.any().exactOptional() }),
      ),
    )
    .exactOptional(),
  named: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
          .refine((val) => !z.lazy(() => CodeSchema).safeParse(val).success)
          .safeParse(val).success,
    )
    .pipe(z.intersection(SeqSchema, z.object({ code: z.any().exactOptional() })))
    .exactOptional(),
  either: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              !z
                .union([
                  z.any().check((ctx) => {
                    const val = ctx.value
                    if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                      return
                    const result = z
                      .looseObject({})
                      .refine((val) => ['code'].every((key) => globalThis.Object.hasOwn(val, key)))
                      .safeParse(val)
                    if (!result.success) {
                      for (const issue of result.error.issues) {
                        ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                      }
                    }
                  }),
                  z.any().check((ctx) => {
                    const val = ctx.value
                    if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                      return
                    const result = z
                      .looseObject({})
                      .refine((val) => ['name'].every((key) => globalThis.Object.hasOwn(val, key)))
                      .safeParse(val)
                    if (!result.success) {
                      for (const issue of result.error.issues) {
                        ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                      }
                    }
                  }),
                ])
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(
      z.intersection(
        z.object({
          seq: z
            .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
            .transform((val) => globalThis.BigInt(val))
            .pipe(z.int64())
            .exactOptional(),
        }),
        z.object({ code: z.any().exactOptional(), name: z.any().exactOptional() }),
      ),
    )
    .exactOptional(),
})
