import { Effect, Schema, SchemaGetter, SchemaIssue } from 'effect'

const ConnectionBaseSchema = Schema.Struct({
  name: Schema.optionalKey(Schema.String),
  type: Schema.optionalKey(Schema.Literals(['Sample', 'Kafka'])),
})

const KafkaConnectionSchema = (() => {
  const M0 = ConnectionBaseSchema
  const M1 = Schema.Struct({ bootstrapServers: Schema.optionalKey(Schema.String) })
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

const SampleConnectionSchema = ConnectionBaseSchema

const ConnectionSchema = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.optionalKey(Schema.String),
    type: Schema.optionalKey(Schema.Literals(['Sample', 'Kafka'])),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    Schema.is(
      Schema.Union([
        (() => {
          const M0 = SampleConnectionSchema
          const M1 = Schema.Struct({ type: Schema.Literal('Sample') })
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
                        typeof value === 'object' &&
                        value !== null &&
                        !globalThis.Array.isArray(value),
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
        (() => {
          const M0 = KafkaConnectionSchema
          const M1 = Schema.Struct({ type: Schema.Literal('Kafka') })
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
                        typeof value === 'object' &&
                        value !== null &&
                        !globalThis.Array.isArray(value),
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
      ]),
    )(input),
  ),
)

export const ConnectionsSchema = Schema.Array(ConnectionSchema)

export type Connections = typeof ConnectionsSchema.Type
