import * as v from 'valibot'

export const ProtoSchema = v.object({
  opts: v.optional(v.looseObject({}), { ['__proto__']: { x: 1 } }),
})

export type Proto = v.InferOutput<typeof ProtoSchema>
