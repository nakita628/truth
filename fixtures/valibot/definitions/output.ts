import * as v from 'valibot'

type _A = { b?: _B }

type _C = string

type _B = { c?: _C }

const C: v.GenericSchema<unknown, _C> = v.string()

const B: v.GenericSchema<unknown, _B> = v.object({ c: v.exactOptional(v.lazy(() => C)) })

export const A: v.GenericSchema<unknown, _A> = v.object({ b: v.exactOptional(v.lazy(() => B)) })

export type AOutput = v.InferOutput<typeof A>
