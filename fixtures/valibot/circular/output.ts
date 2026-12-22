import * as v from 'valibot'

type B = { a?: A }

const BSchema: v.GenericSchema<unknown, B> = v.object({ a: v.exactOptional(v.lazy(() => ASchema)) })

export type A = { b?: B }

export const ASchema: v.GenericSchema<unknown, A> = v.object({ b: v.exactOptional(BSchema) })
