import * as z from 'zod'

export const NamedSchema = z.object({
  named: z
    .object({
      constructor: z.preprocess(
        (val) => (typeof val === 'function' ? undefined : val),
        z.string().optional(),
      ),
      toString: z.preprocess(
        (val) => (typeof val === 'function' ? undefined : val),
        z.string().optional(),
      ),
      valueOf: z.preprocess(
        (val) => (typeof val === 'function' ? undefined : val),
        z.number().optional(),
      ),
    })
    .overwrite((val) => {
      if (val['constructor'] === undefined) delete val['constructor']
      if (val['toString'] === undefined) delete val['toString']
      if (val['valueOf'] === undefined) delete val['valueOf']
      return val
    })
    .exactOptional(),
  required: z
    .object({
      constructor: z.preprocess((val) => (typeof val === 'function' ? undefined : val), z.string()),
    })
    .exactOptional(),
  counted: z
    .looseObject({
      constructor: z.preprocess(
        (val) => (typeof val === 'function' ? undefined : val),
        z.string().optional(),
      ),
    })
    .overwrite((val) => {
      if (val['constructor'] === undefined) delete val['constructor']
      return val
    })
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
    .exactOptional(),
  dependent: z
    .looseObject({ a: z.any().exactOptional() })
    .refine(
      (val) => !globalThis.Object.hasOwn(val, 'constructor') || globalThis.Object.hasOwn(val, 'a'),
    )
    .exactOptional(),
  needsPrototype: z
    .looseObject({})
    .refine((val) => ['prototype'].every((key) => globalThis.Object.hasOwn(val, key)))
    .exactOptional(),
  variant: z
    .discriminatedUnion('kind', [
      z
        .object({
          kind: z.literal('a'),
          constructor: z.preprocess(
            (val) => (typeof val === 'function' ? undefined : val),
            z.string().optional(),
          ),
        })
        .overwrite((val) => {
          if (val['constructor'] === undefined) delete val['constructor']
          return val
        }),
      z.object({ kind: z.literal('b') }),
    ])
    .exactOptional(),
})

export type Named = z.infer<typeof NamedSchema>
