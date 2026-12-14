import { type } from 'arktype'

export const IntList = type('unknown[]')
  .narrow(
    (data: unknown[]) => data.filter((item) => type('number.integer').allows(item)).length >= 2,
  )
  .narrow(
    (data: unknown[]) => data.filter((item) => type('number.integer').allows(item)).length <= 3,
  )

export type IntList = typeof IntList.infer
