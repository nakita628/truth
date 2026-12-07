import { Schema } from 'effect'

export const Extended = Schema.Unknown.check(
  Schema.makeFilter(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      Array.isArray(input) ||
      ((__re0: RegExp | undefined) =>
        Object.entries(input).every(
          ([k, v]) =>
            !(__re0 ??= new RegExp('^x-')).test(k) || Schema.is(Schema.toEncoded(Schema.String))(v),
        ))(undefined),
  ),
  Schema.makeFilter(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      Array.isArray(input) ||
      ((__re0: RegExp | undefined) =>
        Object.keys(input).every(
          (k) => ['a'].includes(k) || (__re0 ??= new RegExp('^x-')).test(k),
        ))(undefined),
  ),
).pipe(Schema.decodeTo(Schema.Struct({ a: Schema.optionalKey(Schema.String) })))

export type Extended = typeof Extended.Type
