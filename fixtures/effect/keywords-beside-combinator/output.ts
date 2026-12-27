import { Effect, Schema, SchemaGetter, SchemaIssue, SchemaTransformation } from 'effect'

const IdSchema = Schema.Union([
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

const NameSchema = Schema.String

export const ProfileSchema = Schema.Struct({
  nickname: Schema.optionalKey(
    (() => {
      const M0 = NameSchema
      const M1 = Schema.Unknown.check(
        Schema.makeFilter(
          (input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 3,
        ),
      )
      const isAll = (input: unknown): input is typeof M0.Type =>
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
  code: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Null]).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) => typeof input !== 'string' || globalThis.Array.from(input).length >= 3,
            ),
          ),
        )(input),
      ),
    ),
  ),
  count: Schema.optionalKey(
    Schema.Union([Schema.Number, Schema.Null]).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 3,
            ),
          ),
        )(input),
      ),
    ),
  ),
  list: Schema.optionalKey(
    Schema.Union([Schema.Array(Schema.Unknown), Schema.Null]).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) =>
                !globalThis.Array.isArray(input) ||
                Schema.is(Schema.Array(Schema.String).check(Schema.isMinLength(2)))(input),
            ),
          ),
        )(input),
      ),
    ),
  ),
  unit: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => Schema.is(Schema.Literals(['a', 'b']))(input)),
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Union([
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'string' ||
                  Schema.is(Schema.String.check(Schema.isMinCodePoints(1)))(input),
              ),
            ),
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'string' ||
                  Schema.is(Schema.String.check(Schema.isMaxCodePoints(0)))(input),
              ),
            ),
          ]),
        )(input),
      ),
    ),
  ),
  kind: Schema.optionalKey(
    Schema.Literal('a').check(Schema.makeFilter((input) => Schema.is(Schema.String)(input))),
  ),
  owner: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  !Schema.is(
                    Schema.Unknown.check(
                      Schema.makeFilter(
                        (input) =>
                          !globalThis.Array.isArray(input) ||
                          Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(2)))(
                            input,
                          ),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ).pipe(Schema.decodeTo(Schema.Union([IdSchema, Schema.Array(Schema.Unknown)]))),
  ),
})

export type Profile = typeof ProfileSchema.Type
