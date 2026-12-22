import { Effect, Schema, SchemaGetter, SchemaIssue } from 'effect'

type E = {
  readonly label?: string
  readonly reference?: E
  readonly flags?: readonly string[]
  readonly meta?: { [key: string]: string }
}

const ESchema: Schema.Schema<E> = Schema.Struct({
  label: Schema.optionalKey(Schema.String),
  reference: Schema.optionalKey(Schema.suspend(() => ESchema)),
  flags: Schema.optionalKey(Schema.Array(Schema.String).check(Schema.isUnique())),
  meta: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
})

const DSchema = Schema.Struct({
  score: Schema.Number.check(
    Schema.isInt(),
    Schema.isGreaterThanOrEqualTo(0),
    Schema.isLessThanOrEqualTo(100),
  ).pipe(Schema.withDecodingDefault(Effect.succeed(50))),
  extra: Schema.optionalKey(Schema.Union([Schema.Null, ESchema])),
})

const BSchema = Schema.Struct({
  type: Schema.Literal('B'),
  name: Schema.String,
  detail: (() => {
    const M0 = DSchema
    const M1 = Schema.Struct({
      comment: Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed('N/A'))),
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
})

const CSchema = Schema.Struct({
  type: Schema.Literal('C'),
  entries: Schema.Array(ESchema).check(Schema.isMinLength(1)),
})

export const ASchema = Schema.Struct({
  id: Schema.String.check(Schema.isUUID()),
  type: Schema.Literals(['B', 'C']),
  payload: Schema.Union([BSchema, CSchema]),
})
