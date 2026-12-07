import { Schema } from 'effect'

export const KeyRules = Schema.StructWithRest(Schema.Struct({ a: Schema.String }), [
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
  Schema.makeFilter((input) => ['kind'].every((key) => Object.hasOwn(input, key))),
  Schema.makeFilter((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          (__re0 ??= new RegExp('^x-')).test(key) ||
          Schema.is(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(value),
      ))(undefined),
  ),
)

export type KeyRules = typeof KeyRules.Type
