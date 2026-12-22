import { Schema, SchemaIssue } from 'effect'

export const ExtendedSchema = Schema.Unknown.check(
  Schema.makeFilter((input) => {
    if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input)) return true
    let $re0: globalThis.RegExp | undefined
    for (const [k, v] of globalThis.Object.entries(input)) {
      if (($re0 ??= new globalThis.RegExp('^x-')).test(k)) {
        const result = Schema.decodeUnknownResult(Schema.toEncoded(Schema.String))(v)
        if (result._tag === 'Failure') return { path: [k], issue: result.failure.issue }
      }
    }
    return true
  }),
  Schema.makeFilter((input) => {
    if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input)) return true
    let $re0: globalThis.RegExp | undefined
    for (const [k, v] of globalThis.Object.entries(input)) {
      if (!(['a'].includes(k) || ($re0 ??= new globalThis.RegExp('^x-')).test(k))) {
        return { path: [k], issue: new SchemaIssue.UnexpectedKey(Schema.Never.ast, v) }
      }
    }
    return true
  }),
).pipe(Schema.decodeTo(Schema.Struct({ a: Schema.optionalKey(Schema.String) })))

export type Extended = typeof ExtendedSchema.Type
