import * as z from 'zod'

const CSchema = z.string()

const BSchema = z.object({ c: CSchema.exactOptional() })

export const ASchema = z.object({ b: BSchema.exactOptional() })

export type A = z.infer<typeof ASchema>
