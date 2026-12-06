import { type } from 'arktype'

export const Closed = type({
  'box?': type(
    type(
      type(
        type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
      ).or(type({ 'a?': 'unknown', 'b?': 'unknown' })),
    ).and(type(type({ 'a?': 'string' })).and(type({ 'b?': 'string' }))),
  ).and(
    type(
      type('unknown').narrow(
        (data: unknown) => typeof data !== 'object' || data === null || Array.isArray(data),
      ),
    ).or(type(type({})).and({ '[/^(?!(?:a|b)$)/]': 'never' })),
  ),
  'either?': type(
    type(
      type(
        type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
      ).or(type({ 'a?': 'unknown' })),
    ).and(type('string').or(type({ 'a?': 'number' }))),
  ).and(
    type(
      type('unknown').narrow(
        (data: unknown) => typeof data !== 'object' || data === null || Array.isArray(data),
      ),
    ).or(type(type({})).and({ '[/^(?!(?:a)$)/]': 'never' })),
  ),
  filled: type(type({})).and(
    type(
      type('unknown').narrow(
        (data: unknown) => typeof data !== 'object' || data === null || Array.isArray(data),
      ),
    ).or(type(type({})).and({ '[/^/]': 'never' })),
  ),
})

export type Closed = typeof Closed.infer
