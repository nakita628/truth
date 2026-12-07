import { type } from 'arktype'

export const Schema = type({ 'a?': 'number', 'kind?': 'string' })
  .narrow((data) => !globalThis.Object.hasOwn(data, 'a') || type({ 'b?': 'number' }).allows(data))
  .narrow(
    (data) =>
      !globalThis.Object.hasOwn(data, 'constructor') || type({ 'c2?': 'number' }).allows(data),
  )
  .narrow((data) =>
    (($ifPassed) =>
      globalThis.Object.keys(data).every(
        (key) =>
          ['a', 'kind'].includes(key) ||
          ($ifPassed && ['flag', 'x'].includes(key)) ||
          (!$ifPassed && ['y'].includes(key)) ||
          (globalThis.Object.hasOwn(data, 'a') && ['b'].includes(key)) ||
          (globalThis.Object.hasOwn(data, 'constructor') && ['c2'].includes(key)),
      ))(type({ kind: "'x'", 'flag?': 'true' }).allows(data)),
  )
  .narrow(
    (data) =>
      !type({ kind: "'x'", 'flag?': 'true' }).allows(data) || type({ 'x?': 'number' }).allows(data),
  )
  .narrow(
    (data) =>
      type({ kind: "'x'", 'flag?': 'true' }).allows(data) || type({ 'y?': 'number' }).allows(data),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Schema = typeof Schema.infer
