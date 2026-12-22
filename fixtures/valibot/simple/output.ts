import * as v from 'valibot'

export const Schema = v.object({ name: v.string(), age: v.exactOptional(v.number()) })

export type Schema = v.InferOutput<typeof Schema>
