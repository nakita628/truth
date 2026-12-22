import { type } from 'arktype'

export const ContactsSchema = type({
  'contact?': type({ name: 'string' }).narrow((data: unknown) => data !== null),
  'method?': type({ name: 'string', 'email?': 'string', 'phone?': 'string' }).narrow(
    (data: unknown) =>
      !type('unknown')
        .narrow(
          (data) =>
            typeof data !== 'object' ||
            data === null ||
            globalThis.Array.isArray(data) ||
            type({ email: 'unknown', phone: 'unknown' }).allows(data),
        )
        .allows(data),
  ),
  'code?': type('unknown')
    .narrow(
      (data) =>
        typeof data !== 'string' ||
        type('string')
          .narrow(
            (data, ctx) =>
              globalThis.Array.from(data).length >= 2 ||
              ctx.reject({
                code: 'minLength',
                rule: 2,
                actual: globalThis.String(globalThis.Array.from(data).length),
              }),
          )
          .allows(data),
    )
    .narrow((data: unknown) => data !== 'ab'),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Contacts = typeof ContactsSchema.infer
