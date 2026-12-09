import * as v from 'valibot'

type _Schema = { children?: v.InferOutput<typeof Schema>[] }

export const Schema: v.GenericSchema<unknown, _Schema> = v.object({
  children: v.exactOptional(v.array(v.lazy(() => Schema))),
})

export type SchemaOutput = v.InferOutput<typeof Schema>
