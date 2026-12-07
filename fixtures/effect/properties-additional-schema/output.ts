import { Schema } from 'effect'

export const Tagged = Schema.StructWithRest(Schema.Struct({ name: Schema.String }), [
  Schema.Record(Schema.String, Schema.Unknown),
]).check(
  Schema.makeFilter((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) => !re0.test(key) || Schema.is(Schema.toEncoded(Schema.String))(value),
      ))(new RegExp('^x-')),
  ),
  Schema.makeFilter((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          re0.test(key) ||
          Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(new RegExp('^x-')),
  ),
)

export type Tagged = typeof Tagged.Type
