import * as v from 'valibot'

const ColorSchema = v.picklist(['red', 'blue'])

type Zoo = Animal[]

const ZooSchema: v.GenericSchema<unknown, Zoo> = v.array(v.lazy(() => AnimalSchema))

const TownSchema = v.object({ zoo: v.exactOptional(ZooSchema) })

export type Animal = { name: string; color?: v.InferOutput<typeof ColorSchema> }

export const AnimalSchema: v.GenericSchema<unknown, Animal> = v.object({
  name: v.string(),
  color: v.exactOptional(ColorSchema),
})
