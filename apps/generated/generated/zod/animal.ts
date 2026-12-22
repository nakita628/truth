import * as z from 'zod'

const AnimalSchema = z
  .strictObject({
    name: z.string().meta({ description: 'The name of the animal' }),
    species: z.string().meta({ description: 'The species of the animal' }),
    get offspring() {
      return z.array(AnimalSchema).meta({ description: 'List of child animals' }).exactOptional()
    },
  })
  .meta({ description: 'An animal that can have offspring' })

export const Schema = AnimalSchema
