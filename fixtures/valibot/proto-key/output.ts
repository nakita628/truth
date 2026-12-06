import * as v from 'valibot'

export const Proto = v.object({ opts: v.optional(v.looseObject({}), { ['__proto__']: { x: 1 } }) })

export type ProtoOutput = v.InferOutput<typeof Proto>
