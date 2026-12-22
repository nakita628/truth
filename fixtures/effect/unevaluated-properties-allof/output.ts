import { Effect, Schema, SchemaGetter, SchemaIssue } from 'effect'

const BaseSchema = Schema.Struct({ meta: Schema.optionalKey(Schema.String) })

export const BucketSchema = Schema.Unknown.check(
  Schema.makeFilter((input) => {
    if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input)) return true
    for (const [k, v] of globalThis.Object.entries(input)) {
      if (!['meta', 'doc_count'].includes(k)) {
        const result = Schema.decodeUnknownResult(Schema.toEncoded(BaseSchema))(v)
        if (result._tag === 'Failure') return { path: [k], issue: result.failure.issue }
      }
    }
    return true
  }),
).pipe(
  Schema.decodeTo(
    (() => {
      const M0 = BaseSchema
      const M1 = Schema.Struct({ doc_count: Schema.Number.check(Schema.isInt()) })
      const isAll = (input: unknown): input is typeof M0.Type & typeof M1.Type =>
        Schema.is(M0)(input) && Schema.is(M1)(input)
      return Schema.Unknown.pipe(
        Schema.decodeTo(Schema.declare(isAll), {
          decode: SchemaGetter.transformEffect((input) =>
            Effect.all([
              Schema.decodeUnknownEffect(M0)(input),
              Schema.decodeUnknownEffect(M1)(input),
            ]).pipe(
              Effect.mapError((error) => error.issue),
              Effect.flatMap((values) => {
                const merged = values.every(
                  (value) =>
                    typeof value === 'object' && value !== null && !globalThis.Array.isArray(value),
                )
                  ? values.reduce((out, value: unknown) => {
                      const source = value as { readonly [key: PropertyKey]: unknown }
                      for (const k of globalThis.Reflect.ownKeys(source))
                        if (globalThis.Object.prototype.propertyIsEnumerable.call(source, k))
                          globalThis.Object.defineProperty(out, k, {
                            value: source[k],
                            enumerable: true,
                            writable: true,
                            configurable: true,
                          })
                      return out
                    }, {})
                  : values[0]
                return isAll(merged)
                  ? Effect.succeed(merged)
                  : Effect.fail(new SchemaIssue.InvalidValue(undefined, merged))
              }),
            ),
          ),
          encode: SchemaGetter.passthrough({ strict: false }),
        }),
      )
    })(),
  ),
)

export type Bucket = typeof BucketSchema.Type
