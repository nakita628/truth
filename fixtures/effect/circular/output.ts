import { Schema } from 'effect'

type B = { readonly a?: A }

const BSchema: Schema.Schema<B> = Schema.Struct({
  a: Schema.optionalKey(Schema.suspend(() => ASchema)),
})

export type A = { readonly b?: B }

export const ASchema: Schema.Schema<A> = Schema.Struct({ b: Schema.optionalKey(BSchema) })
