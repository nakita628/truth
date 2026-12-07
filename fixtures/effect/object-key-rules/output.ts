import { Schema } from 'effect'

export const KeyRules = Schema.StructWithRest(Schema.Struct({ a: Schema.String }), [
  Schema.Record(Schema.String, Schema.Unknown),
]).check(
  Schema.makeFilter((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) => !re0.test(key) || Schema.is(Schema.toEncoded(Schema.String))(value),
      ))(new RegExp('^x-')),
  ),
  Schema.makeFilter((input) => ['kind'].every((key) => Object.hasOwn(input, key))),
  Schema.makeFilter((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          re0.test(key) ||
          Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(new RegExp('^x-')),
  ),
)

export type KeyRules = typeof KeyRules.Type
