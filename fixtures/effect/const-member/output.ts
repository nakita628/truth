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

const ModeSchema = Schema.Literals(['draft', 'publish'])

const NoteSchema = Schema.NullOr(Schema.String)

export const CommandSchema = Schema.Struct({
  either: Schema.optionalKey(
    Schema.Union([
      Schema.Struct({
        mode: (() => {
          const M0 = ModeSchema
          const M1 = Schema.Literal('draft')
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
      }),
      Schema.Struct({
        mode: (() => {
          const M0 = ModeSchema
          const M1 = Schema.Literal('publish')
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
        title: Schema.String,
      }),
    ]),
  ),
  mode: Schema.optionalKey(
    (() => {
      const M0 = ModeSchema
      const M1 = Schema.Literal('draft')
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
      .pipe(Schema.decodeTo(Schema.Literal(5n))),
  ),
  none: Schema.optionalKey(
    (() => {
      const M0 = NoteSchema
      const M1 = Schema.Null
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

export type Command = typeof CommandSchema.Type
