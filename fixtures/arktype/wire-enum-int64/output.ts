import { type } from 'arktype'

export const QuerySchema = type({
  'rank?': type('string')
    .pipe((data) => (data === '-1' ? -1n : data === '2' ? 2n : data))
    .to("'none' | -1n | 2n"),
  'count?': type('string')
    .pipe((data) => (data === '0' ? 0n : data === 'true' ? true : data))
    .to("'all' | 0n | true"),
})

export type Query = typeof QuerySchema.infer
