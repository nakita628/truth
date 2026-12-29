import * as z from 'zod'

export const RequestSchema = z.object({
  plain: z.object({ a: z.string().exactOptional() }, { error: 'bad' }).exactOptional(),
  open: z.object({}, { error: 'bad' }).exactOptional(),
  record: z.record(z.string(), z.string(), { error: 'bad' }).exactOptional(),
  least: z
    .looseObject({ a: z.string().exactOptional() }, { error: 'bad' })
    .refine((val) => globalThis.Object.keys(val).length >= 1, { error: 'bad' })
    .exactOptional(),
  most: z
    .looseObject({}, { error: 'bad' })
    .refine((val) => globalThis.Object.keys(val).length <= 1, { error: 'bad' })
    .exactOptional(),
  names: z
    .looseObject({}, { error: 'bad' })
    .refine(
      (val) => globalThis.Object.keys(val).every((key) => globalThis.Array.from(key).length <= 1),
      { error: 'bad' },
    )
    .exactOptional(),
  patterns: z
    .looseObject({}, { error: 'bad' })
    .refine(
      (val) =>
        (($re0: globalThis.RegExp | undefined) =>
          globalThis.Object.entries(val).every(
            ([key, value]) =>
              !($re0 ??= new globalThis.RegExp('^a')).test(key) ||
              z.string().safeParse(value).success,
          ))(undefined),
      { error: 'bad' },
    )
    .exactOptional(),
  closed: z
    .strictObject(
      { a: z.string().exactOptional() },
      { error: (issue) => (issue.code === 'unrecognized_keys' ? 'extra' : 'bad') },
    )
    .exactOptional(),
  list: z.array(z.string(), { error: 'bad' }).exactOptional(),
  nullable: z.string({ error: 'bad' }).nullable().exactOptional(),
})

export type RequestType = z.infer<typeof RequestSchema>
