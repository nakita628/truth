import { scope } from 'arktype'

const types = scope({
  AnimalSchema: [
    {
      name: ['string', '@', 'The name of the animal'],
      species: ['string', '@', 'The species of the animal'],
      'offspring?': ['AnimalSchema[]', '@', 'List of child animals'],
      '+': 'reject',
    },
    '@',
    'An animal that can have offspring',
  ],
  Schema: 'AnimalSchema',
}).export()

export const Schema = types.Schema
