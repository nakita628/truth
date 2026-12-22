import * as v from 'valibot'

export const ColorSchema = v.picklist(['赤', '緑', '青'], '色は赤・緑・青のいずれかです')

export type Color = v.InferOutput<typeof ColorSchema>
