import { type } from 'arktype'

export const Ranked = type({
  rank: type('unknown')
    .pipe((data) =>
      data === -1
        ? -1n
        : data === 2
          ? 2n
          : data === 7
            ? 7n
            : data === '-1'
              ? -1n
              : data === '2'
                ? 2n
                : data,
    )
    .to("'none' | '7' | -1n | 2n | 7n"),
})

export type Ranked = typeof Ranked.infer
