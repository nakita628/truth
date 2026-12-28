import { Schema } from 'effect'

const ColorSchema = Schema.Literals(['red', 'blue'])

type Zoo = readonly Animal[]

const ZooSchema: Schema.Schema<Zoo> = Schema.Array(Schema.suspend(() => AnimalSchema))

const TownSchema = Schema.Struct({ zoo: Schema.optionalKey(ZooSchema) })

export type Animal = { readonly name: string; readonly color?: typeof ColorSchema.Type }

export const AnimalSchema: Schema.Schema<Animal> = Schema.Struct({
  name: Schema.String,
  color: Schema.optionalKey(ColorSchema),
})
