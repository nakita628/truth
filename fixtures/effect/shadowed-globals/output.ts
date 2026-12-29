import { Schema } from 'effect'

export const ObjectSchema = Schema.StructWithRest(
  Schema.Struct({
    a: Schema.optionalKey(Schema.String),
    b: Schema.optionalKey(Schema.Number.check(Schema.isInt())),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 1),
  Schema.makeFilter(
    (input) => !globalThis.Object.hasOwn(input, 'a') || globalThis.Object.hasOwn(input, 'b'),
  ),
)

export type ObjectType = typeof ObjectSchema.Type
