import { Schema } from 'effect'

type Animal = {
  readonly name: string
  readonly species: string
  readonly offspring?: readonly Animal[]
}

const AnimalSchema: Schema.Schema<Animal> = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String.annotate({ description: 'The name of the animal' }),
    species: Schema.String.annotate({ description: 'The species of the animal' }),
    offspring: Schema.optionalKey(
      Schema.Array(Schema.suspend(() => AnimalSchema)).annotate({
        description: 'List of child animals',
      }),
    ),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
)
  .check(
    Schema.makeFilter((input) =>
      globalThis.Object.keys(input).every((key) => ['name', 'species', 'offspring'].includes(key)),
    ),
  )
  .annotate({ description: 'An animal that can have offspring' })

export const Schema_ = AnimalSchema
