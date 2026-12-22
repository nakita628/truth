import { Schema } from 'effect'

export type Schema_ = { readonly children?: readonly Schema_[] }

export const Schema_: Schema.Schema<Schema_> = Schema.Struct({
  children: Schema.optionalKey(Schema.Array(Schema.suspend(() => Schema_))),
})
