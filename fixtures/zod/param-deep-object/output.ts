import * as z from 'zod'

export const FilterSchema = z.preprocess(
  (val) => {
    if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return val
    const out = globalThis.Object.entries(val).reduce<{ [k: string]: unknown }>(
      (acc, [key, value]) => {
        const name = /^[^[\]]+\[([^\]]+)\]$/u.exec(key)?.[1]
        return name === undefined ? acc : { ...acc, [name]: value }
      },
      {},
    )
    return globalThis.Object.keys(out).length > 0 ? out : val
  },
  z.object({
    age: z.preprocess(
      (val) =>
        typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
      z.number().int(),
    ),
    name: z.string().exactOptional(),
  }),
)

export type Filter = z.infer<typeof FilterSchema>
