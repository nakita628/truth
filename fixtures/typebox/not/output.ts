// FIXME: JSON Schema `not` is not enforced by this generator; TypeBox v1 has no runtime `Type.Not` and `Value.Check` ignores the keyword (the schema is generated without it)

import { Type, type Static } from 'typebox'

export const NotStringSchema = Type.Any({ errorMessage: 'Must not be a string' })

export type NotString = Static<typeof NotStringSchema>
