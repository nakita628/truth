import { Schema } from 'effect'

export const Mixed = Schema.Record(Schema.String, Schema.Unknown).check(
  Schema.makeFilter((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^S:')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.String))(value),
      ))(undefined),
  ),
  Schema.makeFilter((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^I:')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(undefined),
  ),
)

export type Mixed = typeof Mixed.Type
