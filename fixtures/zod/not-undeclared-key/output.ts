import * as z from 'zod'

const LegacySchema = z.any().check((ctx) => {
  const val = ctx.value
  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
  const result = z
    .looseObject({})
    .refine((val) => ['legacy'].every((key) => globalThis.Object.hasOwn(val, key)))
    .safeParse(val)
  if (!result.success) {
    for (const issue of result.error.issues) {
      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
    }
  }
})

export const UploadSchema = z
  .looseObject({
    file: z
      .looseObject({ path: z.string().exactOptional() })
      .refine(
        (val) =>
          !z
            .any()
            .check((ctx) => {
              const val = ctx.value
              if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
              const result = z
                .looseObject({})
                .refine((val) => ['url'].every((key) => globalThis.Object.hasOwn(val, key)))
                .safeParse(val)
              if (!result.success) {
                for (const issue of result.error.issues) {
                  ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                }
              }
            })
            .safeParse(val).success,
      )
      .exactOptional(),
    range: z
      .looseObject({ from: z.int().exactOptional(), to: z.int().exactOptional() })
      .refine(
        (val) =>
          !z
            .any()
            .check((ctx) => {
              const val = ctx.value
              if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
              const result = z
                .looseObject({})
                .check((ctx) => {
                  const val = ctx.value
                  if (!(globalThis.Object.keys(val).length >= 3)) {
                    ctx.issues.push({
                      code: 'too_small',
                      origin: 'object',
                      minimum: 3,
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
      .exactOptional(),
    owner: z
      .looseObject({ id: z.int().exactOptional() })
      .refine(
        (val) =>
          !z
            .union([
              z.any().check((ctx) => {
                const val = ctx.value
                if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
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
              z.object({ id: z.literal(0) }),
            ])
            .safeParse(val).success,
      )
      .exactOptional(),
  })
  .refine((val) => !LegacySchema.safeParse(val).success)

export type Upload = z.infer<typeof UploadSchema>
