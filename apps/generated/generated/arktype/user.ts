import { type } from 'arktype'

export const UserSchema = type({
  id: type('string.uuid').describe('Unique identifier for the user'),
  name: type('string')
    .narrow(
      (data, ctx) =>
        globalThis.Array.from(data).length >= 1 ||
        ctx.reject({
          code: 'minLength',
          rule: 1,
          actual: globalThis.String(globalThis.Array.from(data).length),
        }),
    )
    .describe('Name of the user'),
  'age?': type('number.integer >= 0').describe('Age of the user'),
  email: type('string.email').describe('Email address'),
  'isActive?': type('boolean').describe('Whether the user is active'),
  '+': 'reject',
})
