import { Effect, Schema, SchemaGetter, SchemaIssue, SchemaTransformation } from 'effect'

const DSchema = Schema.NullOr(
  Schema.Struct({ text: Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed('x'))) }),
)

const USchema = Schema.Struct({
  text: Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed('x'))),
})

export const HolderSchema = Schema.Struct({
  detail: Schema.optionalKey(
    (() => {
      const M0 = DSchema
      const M1 = Schema.Struct({
        id: Schema.optionalKey(
          Schema.Union([
            Schema.BigInt,
            Schema.Number.check(Schema.isInt()),
            Schema.String.check(Schema.isPattern(/^-?\d+$/)),
          ])
            .pipe(
              Schema.decodeTo(
                Schema.BigInt,
                SchemaTransformation.transform({
                  decode: (input) => globalThis.BigInt(input),
                  encode: (output) => output,
                }),
              ),
            )
            .check(
              Schema.isBetweenBigInt({
                minimum: -9223372036854775808n,
                maximum: 9223372036854775807n,
              }),
            ),
        ),
      })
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
  loose: Schema.optionalKey(
    (() => {
      const M0 = USchema
      const M1 = Schema.Struct({
        id: Schema.optionalKey(
          Schema.Union([
            Schema.BigInt,
            Schema.Number.check(Schema.isInt()),
            Schema.String.check(Schema.isPattern(/^-?\d+$/)),
          ])
            .pipe(
              Schema.decodeTo(
                Schema.BigInt,
                SchemaTransformation.transform({
                  decode: (input) => globalThis.BigInt(input),
                  encode: (output) => output,
                }),
              ),
            )
            .check(
              Schema.isBetweenBigInt({
                minimum: -9223372036854775808n,
                maximum: 9223372036854775807n,
              }),
            ),
        ),
        ['__proto__']: Schema.optionalKey(Schema.String),
      })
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
})

export type Holder = typeof HolderSchema.Type
