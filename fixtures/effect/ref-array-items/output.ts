import { Effect, Schema, SchemaGetter, SchemaIssue } from 'effect'

const CountSchema = Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(1))

const ListSchema = Schema.Array(Schema.Number.check(Schema.isInt())).check(Schema.isMaxLength(3))

export const BatchSchema = Schema.Struct({
  ids: (() => {
    const M0 = ListSchema
    const M1 = Schema.Array(CountSchema)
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
  })()
    .pipe(Schema.withDecodingDefault(Effect.succeed([1])))
    .annotate({ description: 'The ids to read' }),
})

export type Batch = typeof BatchSchema.Type
