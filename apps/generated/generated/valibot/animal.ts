import * as v from 'valibot'

type Animal = { name: string; species: string; offspring?: Animal[] }

const AnimalSchema: v.GenericSchema<unknown, Animal> = v.pipe(
  v.strictObject({
    name: v.pipe(v.string(), v.description('The name of the animal')),
    species: v.pipe(v.string(), v.description('The species of the animal')),
    offspring: v.exactOptional(
      v.pipe(v.array(v.lazy(() => AnimalSchema)), v.description('List of child animals')),
    ),
  }),
  v.description('An animal that can have offspring'),
)

export const Schema = AnimalSchema
