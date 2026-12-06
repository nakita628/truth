import * as v from 'valibot'

export const Proto = v.object({
  ['__proto__']: v.object({ a: v.string() }),
  opts: v.optional(v.looseObject({}), { ['__proto__']: { x: 1 } }),
})

export type ProtoOutput = v.InferOutput<typeof Proto>
