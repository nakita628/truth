import { Schema } from 'effect'

export const Extended = Schema.Unknown.check(
  Schema.makeFilter(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      globalThis.Array.isArray(input) ||
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(input).every(
          ([k, v]) =>
            !($re0 ??= new globalThis.RegExp('^x-')).test(k) ||
            Schema.is(Schema.toEncoded(Schema.String))(v),
        ))(undefined),
  ),
  Schema.makeFilter(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      globalThis.Array.isArray(input) ||
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.keys(input).every(
          (k) => ['a'].includes(k) || ($re0 ??= new globalThis.RegExp('^x-')).test(k),
        ))(undefined),
  ),
).pipe(Schema.decodeTo(Schema.Struct({ a: Schema.optionalKey(Schema.String) })))

export type Extended = typeof Extended.Type
