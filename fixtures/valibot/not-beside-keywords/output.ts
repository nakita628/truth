import * as v from 'valibot'

export const ContactsSchema = v.object({
  contact: v.exactOptional(
    v.pipe(
      v.object({ name: v.string() }),
      v.check((input) => input !== null),
    ),
  ),
  method: v.exactOptional(
    v.pipe(
      v.object({
        name: v.string(),
        email: v.exactOptional(v.string()),
        phone: v.exactOptional(v.string()),
      }),
      v.check(
        (input) =>
          !v.safeParse(
            v.pipe(
              v.any(),
              v.check(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  globalThis.Array.isArray(input) ||
                  v.safeParse(
                    v.pipe(
                      v.looseObject({}),
                      v.check((input) =>
                        ['email', 'phone'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                    input,
                  ).success,
              ),
            ),
            input,
          ).success,
      ),
    ),
  ),
  code: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          typeof input !== 'string' ||
          v.safeParse(v.pipe(v.string(), v.minCodePoints(2)), input).success,
      ),
      v.check((input) => input !== 'ab'),
    ),
  ),
})

export type Contacts = v.InferOutput<typeof ContactsSchema>
