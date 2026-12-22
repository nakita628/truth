import * as v from 'valibot'

export const StyleSchema = v.object({ style: v.string() })

export type Style = v.InferOutput<typeof StyleSchema>
