import { Schema } from 'effect'

export const BatchSchema = Schema.Struct({
  payload: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          Schema.is(
            Schema.StructWithRest(Schema.Struct({}), [
              Schema.Record(Schema.String, Schema.Unknown),
            ]).check(
              Schema.makeFilter((input) =>
                ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
              ),
            ),
          )(input),
      ),
      Schema.makeFilter(
        (input) =>
          !globalThis.Array.isArray(input) ||
          Schema.is(Schema.Array(Schema.Struct({ id: Schema.Number.check(Schema.isInt()) })))(
            input,
          ),
      ),
    ),
  ),
  tag: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          Schema.is(
            Schema.StructWithRest(Schema.Struct({}), [
              Schema.Record(Schema.String, Schema.Unknown),
            ]).check(Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 1)),
          )(input),
      ),
      Schema.makeFilter(
        (input) =>
          (typeof input !== 'string' ||
            Schema.is(Schema.String.check(Schema.isMinCodePoints(2)))(input)) &&
          (typeof input !== 'number' ||
            Schema.is(Schema.Number.check(Schema.isLessThanOrEqualTo(5)))(input)),
      ),
    ),
  ),
  rule: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !globalThis.Array.isArray(input) ||
          Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(1)))(input),
      ),
    ).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  globalThis.Array.isArray(input) ||
                  Schema.is(
                    Schema.StructWithRest(Schema.Struct({}), [
                      Schema.Record(Schema.String, Schema.Unknown),
                    ]).check(
                      Schema.makeFilter((input) =>
                        ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  globalThis.Array.isArray(input) ||
                  Schema.is(
                    Schema.StructWithRest(Schema.Struct({}), [
                      Schema.Record(Schema.String, Schema.Unknown),
                    ]).check(
                      Schema.makeFilter((input) =>
                        ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
})

export type Batch = typeof BatchSchema.Type
