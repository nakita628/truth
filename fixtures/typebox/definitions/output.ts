import { Type, type Static } from 'typebox'

const CSchema = Type.String()

const BSchema = Type.Object({ c: Type.Optional(CSchema) })

export const ASchema = Type.Object({ b: Type.Optional(BSchema) })

export type A = Static<typeof ASchema>
