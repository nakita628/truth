import * as v from 'valibot'

export const CodeSchema = v.object({
  code: v.pipe(v.string(), v.codePoints(6, 'Code must be exactly 6 characters')),
})

export type Code = v.InferOutput<typeof CodeSchema>
