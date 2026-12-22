import { Schema } from 'effect'

export const SeasonSchema = Schema.Literals(['春', '夏', '秋', '冬'])

export type Season = typeof SeasonSchema.Type
