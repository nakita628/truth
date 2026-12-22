import * as z from 'zod'

const NodeSchema = z.strictObject({
  name: z.string(),
  get children() {
    return z.array(NodeSchema).exactOptional()
  },
})

export const Schema = NodeSchema
