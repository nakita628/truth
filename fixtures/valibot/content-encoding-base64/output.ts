import * as v from 'valibot'

export const PhotoSchema = v.object({ image: v.string() })

export type Photo = v.InferOutput<typeof PhotoSchema>
