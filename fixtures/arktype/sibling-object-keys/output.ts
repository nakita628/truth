import { type } from 'arktype'

export const Siblings = type({
  'bare?': type(
    type(type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]')).or(
      type({ 'a?': 'string' }),
    ),
  ).and(type({})),
  'required?': type(type({ a: 'string' })).and(type({})),
  'numberOrObject?': type(
    type(type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]')).or(
      type({ 'a?': 'string' }),
    ),
  ).and(type('number').or(type({}))),
  'stringOrObject?': type(
    type(type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]')).or(
      type({ 'a?': 'string' }),
    ),
  ).and(type('string').or(type({}))),
  'either?': type(type({ kind: 'unknown' })).and(
    type(type({ a: 'string' })).or(type({ b: 'string' })),
  ),
})

export type Siblings = typeof Siblings.infer
