import * as v from 'valibot'

const CSchema = v.string()

const BSchema = v.object({ c: v.exactOptional(CSchema) })

export const ASchema = v.object({ b: v.exactOptional(BSchema) })

export type A = v.InferOutput<typeof ASchema>
