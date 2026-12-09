import * as z from 'zod'

type _Untyped = {
  sized?: unknown
  listed?: unknown
  short?: unknown
  positive?: unknown
  mixed?: unknown
  refSized?: _Tags & unknown
  bounded?: string[] & unknown
}

type _Tags = string[]

const Tags: z.ZodType<_Tags> = z.array(z.string())

export const Untyped: z.ZodType<_Untyped> = z.object({
  sized: z
    .any()
    .refine(
      (val) =>
        !globalThis.Array.isArray(val) ||
        z
          .array(z.any())
          .min(1)
          .max(2)
          .refine((val) => new globalThis.Set(val).size === val.length)
          .safeParse(val).success,
    )
    .exactOptional(),
  listed: z
    .any()
    .refine((val) => !globalThis.Array.isArray(val) || z.array(z.string()).safeParse(val).success)
    .exactOptional(),
  short: z
    .any()
    .refine(
      (val) =>
        typeof val !== 'string' ||
        z
          .string()
          .check((ctx) => {
            if ([...ctx.value].length > 3)
              ctx.issues.push({
                code: 'too_big',
                maximum: 3,
                origin: 'string',
                inclusive: true,
                input: ctx.value,
              })
          })
          .safeParse(val).success,
    )
    .exactOptional(),
  positive: z
    .any()
    .refine((val) => typeof val !== 'number' || z.number().gt(0).safeParse(val).success)
    .exactOptional(),
  mixed: z
    .any()
    .refine(
      (val) =>
        (!globalThis.Array.isArray(val) || z.array(z.any()).min(1).safeParse(val).success) &&
        (typeof val !== 'string' ||
          z
            .string()
            .check((ctx) => {
              if ([...ctx.value].length < 2)
                ctx.issues.push({
                  code: 'too_small',
                  minimum: 2,
                  origin: 'string',
                  inclusive: true,
                  input: ctx.value,
                })
            })
            .safeParse(val).success),
      { error: 'Too small' },
    )
    .exactOptional(),
  refSized: z
    .intersection(
      z.lazy(() => Tags),
      z
        .any()
        .refine(
          (val) => !globalThis.Array.isArray(val) || z.array(z.any()).min(1).safeParse(val).success,
        ),
    )
    .exactOptional(),
  bounded: z
    .intersection(
      z.array(z.string()),
      z
        .any()
        .refine(
          (val) => !globalThis.Array.isArray(val) || z.array(z.any()).max(1).safeParse(val).success,
        ),
    )
    .exactOptional(),
})

export type Untyped = z.infer<typeof Untyped>
