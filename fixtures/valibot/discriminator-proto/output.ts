import * as v from 'valibot'

type _Shape = _A | _B

type _A = { x: string }

type _B = { y: number }

const A: v.GenericSchema<unknown, _A> = v.object({ x: v.string() })

const B: v.GenericSchema<unknown, _B> = v.object({ y: v.number() })

export const Shape: v.GenericSchema<unknown, _Shape> = v.union([v.lazy(() => A), v.lazy(() => B)])

export type ShapeOutput = v.InferOutput<typeof Shape>
