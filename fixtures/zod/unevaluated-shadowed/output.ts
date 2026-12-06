import * as z from 'zod'

export const Shadowed = z.object({
  typed: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          Object.entries(val).every(
            ([key, value]) => ['a'].includes(key) || z.string().safeParse(value).success,
          ))(raw as Record<string, unknown>),
    )
    .pipe(z.looseObject({ a: z.string().exactOptional() }))
    .exactOptional(),
  open: z.looseObject({ a: z.string().exactOptional() }).exactOptional(),
})

export type Shadowed = z.infer<typeof Shadowed>
