import { Type, type Static } from 'typebox'

export const AmountSchema = Type.BigInt({ minimum: 1, exclusiveMaximum: 100, multipleOf: 5 })

export type Amount = Static<typeof AmountSchema>
