import { type } from 'arktype'

export const AmountSchema = type('bigint | number.integer')
  .or(/^-?\d+$/)
  .pipe((data) => globalThis.BigInt(data))
  .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n)
  .narrow((data: unknown) => ![0n].includes(data as never))

export type Amount = typeof AmountSchema.infer
