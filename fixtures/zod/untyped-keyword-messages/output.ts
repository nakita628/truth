import * as z from 'zod'

export const KeysSchema = z.object({
  bounded: z
    .any()
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .check((ctx) => {
            const val = ctx.value
            if (!(globalThis.Object.keys(val).length >= 1)) {
              ctx.issues.push({
                code: 'too_small',
                origin: 'object',
                minimum: 1,
                inclusive: true,
                input: val,
                continue: true,
              })
            }
          })
          .safeParse(val).success,
      { error: 'need one' },
    )
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .check((ctx) => {
            const val = ctx.value
            if (!(globalThis.Object.keys(val).length <= 2)) {
              ctx.issues.push({
                code: 'too_big',
                origin: 'object',
                maximum: 2,
                inclusive: true,
                input: val,
                continue: true,
              })
            }
          })
          .safeParse(val).success,
      { error: 'bad keys' },
    )
    .exactOptional(),
  dependent: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
      const result = z
        .looseObject({})
        .check((ctx) => {
          const val = ctx.value
          if (!(globalThis.Object.keys(val).length >= 1)) {
            ctx.issues.push({
              code: 'too_small',
              origin: 'object',
              minimum: 1,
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
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .refine(
            (val) => !globalThis.Object.hasOwn(val, 'a') || globalThis.Object.hasOwn(val, 'b'),
          )
          .safeParse(val).success,
      { error: 'b goes with a' },
    )
    .exactOptional(),
  conditional: z
    .any()
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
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
                    .refine((val) => ['kind'].every((key) => globalThis.Object.hasOwn(val, key)))
                    .safeParse(val)
                  if (!result.success) {
                    for (const issue of result.error.issues) {
                      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                    }
                  }
                })
                .safeParse(val).success ||
              z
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
      { error: 'a kind needs a name' },
    )
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .refine(
            (val) =>
              z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
                  const result = z
                    .looseObject({})
                    .refine((val) => ['kind'].every((key) => globalThis.Object.hasOwn(val, key)))
                    .safeParse(val)
                  if (!result.success) {
                    for (const issue of result.error.issues) {
                      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                    }
                  }
                })
                .safeParse(val).success ||
              z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
                  const result = z
                    .looseObject({})
                    .check((ctx) => {
                      const val = ctx.value
                      if (!(globalThis.Object.keys(val).length <= 0)) {
                        ctx.issues.push({
                          code: 'too_big',
                          origin: 'object',
                          maximum: 0,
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
      { error: 'bad keys' },
    )
    .exactOptional(),
  plain: z
    .any()
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .check((ctx) => {
            const val = ctx.value
            if (!(globalThis.Object.keys(val).length >= 1)) {
              ctx.issues.push({
                code: 'too_small',
                origin: 'object',
                minimum: 1,
                inclusive: true,
                input: val,
                continue: true,
              })
            }
          })
          .safeParse(val).success,
      { error: 'bad keys' },
    )
    .exactOptional(),
})

export type Keys = z.infer<typeof KeysSchema>
