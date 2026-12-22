import { Schema } from 'effect'

export const MixedSchema = Schema.Record(Schema.String, Schema.Unknown).check(
  Schema.makeFilter((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^S:')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.String))(value),
      ))(undefined),
  ),
  Schema.makeFilter((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^I:')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(undefined),
  ),
)

export type Mixed = typeof MixedSchema.Type
