import { Schema } from 'effect'

export const Extended = Schema.Unknown.check(
  Schema.makeFilter(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      Array.isArray(input) ||
      ((re0) =>
        Object.entries(input).every(
          ([k, v]) => !re0.test(k) || Schema.is(Schema.toEncoded(Schema.String))(v),
        ))(new RegExp('^x-')),
  ),
  Schema.makeFilter(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      Array.isArray(input) ||
      ((re0) => Object.keys(input).every((k) => ['a'].includes(k) || re0.test(k)))(
        new RegExp('^x-'),
      ),
  ),
).pipe(Schema.decodeTo(Schema.Struct({ a: Schema.optionalKey(Schema.String) })))

export type Extended = typeof Extended.Type
