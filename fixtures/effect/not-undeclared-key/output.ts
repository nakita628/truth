import { Schema } from 'effect'

const LegacySchema = Schema.Unknown.check(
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
            ['legacy'].every((key) => globalThis.Object.hasOwn(input, key)),
          ),
        ),
      )(input),
  ),
)

export const UploadSchema = Schema.StructWithRest(
  Schema.Struct({
    file: Schema.optionalKey(
      Schema.StructWithRest(Schema.Struct({ path: Schema.optionalKey(Schema.String) }), [
        Schema.Record(Schema.String, Schema.Unknown),
      ]).check(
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
                          ['url'].every((key) => globalThis.Object.hasOwn(input, key)),
                        ),
                      ),
                    )(input),
                ),
              ),
            )(input),
        ),
      ),
    ),
    range: Schema.optionalKey(
      Schema.StructWithRest(
        Schema.Struct({
          from: Schema.optionalKey(Schema.Number.check(Schema.isInt())),
          to: Schema.optionalKey(Schema.Number.check(Schema.isInt())),
        }),
        [Schema.Record(Schema.String, Schema.Unknown)],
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
                        Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 3),
                      ),
                    )(input),
                ),
              ),
            )(input),
        ),
      ),
    ),
    owner: Schema.optionalKey(
      Schema.StructWithRest(
        Schema.Struct({ id: Schema.optionalKey(Schema.Number.check(Schema.isInt())) }),
        [Schema.Record(Schema.String, Schema.Unknown)],
      ).check(
        Schema.makeFilter(
          (input) =>
            !Schema.is(
              Schema.Union([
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
                            ['name'].every((key) => globalThis.Object.hasOwn(input, key)),
                          ),
                        ),
                      )(input),
                  ),
                ),
                Schema.Struct({ id: Schema.Literal(0) }),
              ]),
            )(input),
        ),
      ),
    ),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(Schema.makeFilter((input) => !Schema.is(LegacySchema)(input)))

export type Upload = typeof UploadSchema.Type
