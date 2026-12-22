import { Schema } from 'effect'

export const TaggedSchema = Schema.StructWithRest(Schema.Struct({ name: Schema.String }), [
  Schema.Record(Schema.String, Schema.Unknown),
]).check(
  Schema.makeFilter((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.String))(value),
      ))(undefined),
  ),
  Schema.makeFilter((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          ($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(undefined),
  ),
)

export type Tagged = typeof TaggedSchema.Type
