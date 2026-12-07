import * as z from 'zod'

export const Schema = z
  .looseObject({ a: z.number().exactOptional(), kind: z.string().exactOptional() })
  .refine((val) =>
    (($ifPassed) =>
      globalThis.Object.keys(val).every(
        (key) =>
          ['a', 'kind'].includes(key) ||
          ($ifPassed && ['flag', 'x'].includes(key)) ||
          (!$ifPassed && ['y'].includes(key)) ||
          (globalThis.Object.hasOwn(val, 'a') && ['b'].includes(key)) ||
          (globalThis.Object.hasOwn(val, 'constructor') && ['c2'].includes(key)),
      ))(
      z.object({ kind: z.literal('x'), flag: z.literal(true).exactOptional() }).safeParse(val)
        .success,
    ),
  )
  .refine(
    (val) =>
      !globalThis.Object.hasOwn(val, 'a') ||
      z.object({ b: z.number().exactOptional() }).safeParse(val).success,
  )
  .refine(
    (val) =>
      !globalThis.Object.hasOwn(val, 'constructor') ||
      z.object({ c2: z.number().exactOptional() }).safeParse(val).success,
  )
  .refine(
    (val) =>
      !z.object({ kind: z.literal('x'), flag: z.literal(true).exactOptional() }).safeParse(val)
        .success || z.object({ x: z.number().exactOptional() }).safeParse(val).success,
  )
  .refine(
    (val) =>
      z.object({ kind: z.literal('x'), flag: z.literal(true).exactOptional() }).safeParse(val)
        .success || z.object({ y: z.number().exactOptional() }).safeParse(val).success,
  )

export type Schema = z.infer<typeof Schema>
