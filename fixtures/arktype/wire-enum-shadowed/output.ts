// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member
// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import { type } from 'arktype'

export const Query = type({
  'level?': type('string')
    .pipe((data) => (data === '2' ? 2 : data))
    .to("'1' | 1 | 2"),
  'flag?': "'true' | true",
})

export type Query = typeof Query.infer
