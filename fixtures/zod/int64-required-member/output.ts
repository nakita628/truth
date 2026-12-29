import * as z from 'zod'

const PetSchema = z.object({
  id: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .exactOptional(),
  name: z.string().exactOptional(),
})

export const RequestSchema = z.object({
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
                    .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64())
          .exactOptional(),
        name: z.string().exactOptional(),
      }),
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
                    .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64())
          .exactOptional(),
        name: z.string().exactOptional(),
      }),
    )
    .exactOptional(),
  named: z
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
                    .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
    .pipe(PetSchema)
    .exactOptional(),
  count: z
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
                    .check((ctx) => {
                      const val = ctx.value
                      if (!(globalThis.Object.keys(val).length >= 2)) {
                        ctx.issues.push({
                          code: 'too_small',
                          origin: 'object',
                          minimum: 2,
                          inclusive: true,
                          input: val,
                          continue: true,
                        })
                      }
                    })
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
    .pipe(PetSchema)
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
                      .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
    .pipe(PetSchema)
    .exactOptional(),
  nested: z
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
                    .refine((val) => ['name'].every((key) => globalThis.Object.hasOwn(val, key)))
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
      z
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
                        .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
        .pipe(PetSchema),
    )
    .exactOptional(),
})

export type RequestType = z.infer<typeof RequestSchema>
