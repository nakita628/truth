import { Type, type Static } from 'typebox'

export const JsonStringSchema = Type.String()

export type JsonString = Static<typeof JsonStringSchema>
