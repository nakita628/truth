import * as v from 'valibot'

export const StatusSchema = v.object({ label: v.optional(v.nullable(v.string()), 'unknown') })

export type Status = v.InferOutput<typeof StatusSchema>
