import { Schema } from 'effect'

export const Tagged = Schema.StructWithRest(Schema.Struct({ name: Schema.String }), [
  Schema.Record(Schema.String, Schema.Unknown),
]).check(
  Schema.makeFilter((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^x-')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.String))(value),
      ))(undefined),
  ),
  Schema.makeFilter((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          (__re0 ??= new RegExp('^x-')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(undefined),
  ),
)

export type Tagged = typeof Tagged.Type
