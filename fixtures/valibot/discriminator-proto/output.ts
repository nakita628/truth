import * as v from 'valibot'

const ASchema = v.object({ x: v.string() })

const BSchema = v.object({ y: v.number() })

export const ShapeSchema = v.union([ASchema, BSchema])

export type Shape = v.InferOutput<typeof ShapeSchema>
