import * as z from 'zod'

const BSchema = z.object({
  get a() {
    return ASchema.exactOptional()
  },
})

export const ASchema = z.object({ b: BSchema.exactOptional() })

export type A = z.infer<typeof ASchema>
