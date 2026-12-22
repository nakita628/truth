import * as z from 'zod'

export const QuerySchema = z.preprocess(
  (val) =>
    typeof val === 'object' && val !== null && !globalThis.Array.isArray(val)
      ? globalThis.Object.assign(globalThis.Object.create(null), val)
      : val,
  z.object({
    page: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int().min(1),
      )
      .default(1),
    ids: z
      .preprocess(
        (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
        z.array(
          z.preprocess(
            (val) =>
              typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
                ? globalThis.Number(val)
                : val,
            z.number().int(),
          ),
        ),
      )
      .exactOptional(),
    sort: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.union([z.literal(1), z.literal(-1)]),
      )
      .exactOptional(),
    level: z
      .preprocess(
        (val) => (val === '1' ? 1 : val === '2' ? 2 : val),
        z.union([
          z.literal('none'),
          z.literal(1),
          z.literal(2),
          z.literal('latest'),
          z.literal('3'),
        ]),
      )
      .exactOptional(),
    active: z.stringbool().pipe(z.literal(true)).exactOptional(),
    limit: z
      .preprocess(
        (val) => (val === 'null' ? null : val),
        z
          .preprocess(
            (val) =>
              typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
                ? globalThis.Number(val)
                : val,
            z.number().int(),
          )
          .nullable(),
      )
      .exactOptional(),
    cursor: z.coerce.bigint().pipe(z.uint64()).exactOptional(),
    offset: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(val)
            ? globalThis.Number(val)
            : val,
        z.number().min(0),
      )
      .exactOptional(),
    skip: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      )
      .refine((val) => val !== 0)
      .exactOptional(),
    flag: z
      .union([
        z.preprocess(
          (val) =>
            typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
              ? globalThis.Number(val)
              : val,
          z.number().int(),
        ),
        z.stringbool(),
      ])
      .exactOptional(),
    constructor: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      )
      .exactOptional(),
    email: z.string().trim().pipe(z.email()).exactOptional(),
  }),
)

export type Query = z.infer<typeof QuerySchema>
