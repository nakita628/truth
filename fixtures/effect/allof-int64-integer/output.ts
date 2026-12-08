import { Effect, Schema, SchemaGetter, SchemaIssue, SchemaTransformation } from 'effect'

type _Amounts = { readonly inline?: bigint; readonly ref?: _Int64; readonly plain?: _Int64 }

type _Int64 = bigint

const Int64: Schema.Schema<_Int64> = Schema.Union([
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
  .check(Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }))

export const Amounts: Schema.Schema<_Amounts> = Schema.Struct({
  inline: Schema.Union([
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
      Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
      Schema.isGreaterThanOrEqualToBigInt(0n),
    )
    .pipe(Schema.withDecodingDefault(Effect.succeed(3n))),
  ref: Schema.optionalKey(
    (() => {
      const M0 = Schema.suspend(() => Int64)
      const M1 = Schema.Unknown.check(
        Schema.makeFilter(
          (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 0,
        ),
      )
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
  plain: Schema.optionalKey(Schema.suspend(() => Int64)),
})

export type Amounts = typeof Amounts.Type
