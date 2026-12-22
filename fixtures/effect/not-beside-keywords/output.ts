import { Schema } from 'effect'

export const ContactsSchema = Schema.Struct({
  contact: Schema.optionalKey(
    Schema.Struct({ name: Schema.String }).check(Schema.makeFilter((input) => input !== null)),
  ),
  method: Schema.optionalKey(
    Schema.Struct({
      name: Schema.String,
      email: Schema.optionalKey(Schema.String),
      phone: Schema.optionalKey(Schema.String),
    }).check(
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
                        ['email', 'phone'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
  code: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'string' ||
          Schema.is(Schema.String.check(Schema.isMinCodePoints(2)))(input),
      ),
    ).check(Schema.makeFilter((input) => input !== 'ab')),
  ),
})

export type Contacts = typeof ContactsSchema.Type
