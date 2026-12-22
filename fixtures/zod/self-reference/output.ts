import * as z from 'zod'

export const Schema = z.object({
  get children() {
    return z.array(Schema).exactOptional()
  },
})

export type Schema = z.infer<typeof Schema>
