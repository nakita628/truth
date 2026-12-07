import { Schema } from 'effect'

export const Mixed = Schema.Record(Schema.String, Schema.Unknown).check(
  Schema.makeFilter((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) => !re0.test(key) || Schema.is(Schema.toEncoded(Schema.String))(value),
      ))(new RegExp('^S:')),
  ),
  Schema.makeFilter((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) =>
          !re0.test(key) || Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(new RegExp('^I:')),
  ),
)

export type Mixed = typeof Mixed.Type
