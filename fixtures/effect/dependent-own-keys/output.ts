import { Schema } from 'effect'

export const OwnKeysSchema = Schema.Struct({
  dep: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ]).check(
      Schema.makeFilter(
        (input) =>
          !globalThis.Object.hasOwn(input, "it's") ||
          globalThis.Object.hasOwn(input, 'back\\slash'),
      ),
      Schema.makeFilter(
        (input) =>
          !globalThis.Object.hasOwn(input, 'toString') ||
          Schema.is(Schema.Struct({ x: Schema.Number.check(Schema.isInt()) }))(input),
      ),
    ),
  ),
  req: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        ['toString'].every((key) => globalThis.Object.hasOwn(input, key)),
      ),
    ),
  ),
})

export type OwnKeys = typeof OwnKeysSchema.Type
