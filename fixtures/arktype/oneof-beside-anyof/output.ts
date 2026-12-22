import { type } from 'arktype'

export const ContactSchema = type(
  type({ 'email?': 'string', 'phone?': 'string', 'first?': 'string', 'last?': 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
).and(
  type(
    type(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ email: 'unknown' }).allows(data),
      ),
    ).or(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ phone: 'unknown' }).allows(data),
      ),
    ),
  ).and(
    type(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ first: 'unknown' }).allows(data),
      ),
    ).or(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ last: 'unknown' }).allows(data),
      ),
    ),
  ),
)

export type Contact = typeof ContactSchema.infer
