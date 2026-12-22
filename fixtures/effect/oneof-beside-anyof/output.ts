import { Schema } from 'effect'

export const ContactSchema = Schema.StructWithRest(
  Schema.Struct({
    email: Schema.optionalKey(Schema.String),
    phone: Schema.optionalKey(Schema.String),
    first: Schema.optionalKey(Schema.String),
    last: Schema.optionalKey(Schema.String),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    Schema.is(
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
                    ['email'].every((key) => globalThis.Object.hasOwn(input, key)),
                  ),
                ),
              )(input),
          ),
        ),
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
                    ['phone'].every((key) => globalThis.Object.hasOwn(input, key)),
                  ),
                ),
              )(input),
          ),
        ),
      ]).check(
        Schema.makeFilter((input) =>
          Schema.is(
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
                          ['first'].every((key) => globalThis.Object.hasOwn(input, key)),
                        ),
                      ),
                    )(input),
                ),
              ),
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
                          ['last'].every((key) => globalThis.Object.hasOwn(input, key)),
                        ),
                      ),
                    )(input),
                ),
              ),
            ]),
          )(input),
        ),
      ),
    )(input),
  ),
)

export type Contact = typeof ContactSchema.Type
