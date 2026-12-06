import { type } from 'arktype'

export const Siblings = type({
  'bare?': type(type('string | null').or(type({ 'a?': 'string' }))).and(type({})),
  'required?': type(type({ a: 'string' })).and(type({})),
  'either?': type(type({ kind: 'unknown' })).and(
    type(type({ a: 'string' })).or(type({ b: 'string' })),
  ),
})

export type Siblings = typeof Siblings.infer
