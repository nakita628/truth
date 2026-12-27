import * as z from 'zod'

export const KeyChecksSchema = z.object({
  counted: z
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
    .exactOptional(),
  loose: z
    .looseObject({})
    .check((ctx) => {
      const val = ctx.value
      if (!(globalThis.Object.keys(val).length <= 1)) {
        ctx.issues.push({
          code: 'too_big',
          origin: 'object',
          maximum: 1,
          inclusive: true,
          input: val,
          continue: true,
        })
      }
    })
    .exactOptional(),
  dep: z
    .looseObject({})
    .refine((val) => !globalThis.Object.hasOwn(val, 'a') || globalThis.Object.hasOwn(val, 'b'))
    .exactOptional(),
  open: z.looseObject({}).exactOptional(),
  strings: z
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
    .refine((val) =>
      globalThis.Object.values(val).every((value) => z.string().safeParse(value).success),
    )
    .exactOptional(),
  letters: z
    .looseObject({})
    .refine((val) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(val).every(
          ([key, value]) =>
            !($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key) ||
            z.string().safeParse(value).success,
        ))(undefined),
    )
    .refine((val) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.keys(val).every((key) =>
          ($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key),
        ))(undefined),
    )
    .exactOptional(),
})

export type KeyChecks = z.infer<typeof KeyChecksSchema>
