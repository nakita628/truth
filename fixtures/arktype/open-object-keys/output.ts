import { type } from 'arktype'

export const Open = type({
  'open?': type({ 'a?': 'string' }),
  'counted?': type({}).narrow((data) => Object.keys(data).length >= 2),
  'merged?': type(type({ a: 'string' })).and(type({ b: 'string' })),
  'cond?': type({ 'a?': 'string', 'b?': 'string' }).narrow(
    (data) =>
      !type({ a: "'x'" }).allows(data) ||
      type('unknown')
        .narrow(
          (data) =>
            typeof data !== 'object' ||
            data === null ||
            Array.isArray(data) ||
            type({ b: 'unknown' }).allows(data),
        )
        .allows(data),
  ),
})

export type Open = typeof Open.infer
