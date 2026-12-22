import { type } from 'arktype'

export const IntListSchema = type('unknown[]')
  .narrow(
    (data: unknown[]) => data.filter((item) => type('number.integer').allows(item)).length >= 2,
  )
  .narrow(
    (data: unknown[]) => data.filter((item) => type('number.integer').allows(item)).length <= 3,
  )

export type IntList = typeof IntListSchema.infer
