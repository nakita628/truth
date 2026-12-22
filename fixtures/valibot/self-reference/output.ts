import * as v from 'valibot'

export type Schema = { children?: Schema[] }

export const Schema: v.GenericSchema<unknown, Schema> = v.object({
  children: v.exactOptional(v.array(v.lazy(() => Schema))),
})
