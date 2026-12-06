import * as z from 'zod'

export const Proto = z.object({
  ['__proto__']: z.object({ a: z.string() }),
  opts: z
    .looseObject({})
    .default({ ['__proto__']: { x: 1 } })
    .exactOptional(),
})

export type Proto = z.infer<typeof Proto>
