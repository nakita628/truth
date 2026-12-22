import { Schema } from 'effect'

type Animal = {
  readonly name: string
  readonly species: string
  readonly offspring?: readonly Animal[]
}

const AnimalSchema: Schema.Schema<Animal> = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String,
    species: Schema.String,
    offspring: Schema.optionalKey(Schema.Array(Schema.suspend(() => AnimalSchema))),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) => ['name', 'species', 'offspring'].includes(key)),
  ),
)

type Comment = {
  readonly author: string
  readonly text: string
  readonly replies?: readonly Comment[]
}

const CommentSchema: Schema.Schema<Comment> = Schema.StructWithRest(
  Schema.Struct({
    author: Schema.String,
    text: Schema.String,
    replies: Schema.optionalKey(Schema.Array(Schema.suspend(() => CommentSchema))),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) => ['author', 'text', 'replies'].includes(key)),
  ),
)

type Folder = { readonly name: string; readonly children?: readonly Folder[] }

const FolderSchema: Schema.Schema<Folder> = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String,
    children: Schema.optionalKey(Schema.Array(Schema.suspend(() => FolderSchema))),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) => ['name', 'children'].includes(key)),
  ),
)

type Person = {
  readonly name: string
  readonly position: string
  readonly subordinates?: readonly Person[]
}

const PersonSchema: Schema.Schema<Person> = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String,
    position: Schema.String,
    subordinates: Schema.optionalKey(Schema.Array(Schema.suspend(() => PersonSchema))),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) =>
      ['name', 'position', 'subordinates'].includes(key),
    ),
  ),
)

export const SelfReferencingEntitiesSchema = Schema.StructWithRest(
  Schema.Struct({
    animal: Schema.optionalKey(AnimalSchema),
    person: Schema.optionalKey(PersonSchema),
    folder: Schema.optionalKey(FolderSchema),
    comment: Schema.optionalKey(CommentSchema),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
)
  .check(
    Schema.makeFilter((input) =>
      globalThis.Object.keys(input).every((key) =>
        ['animal', 'person', 'folder', 'comment'].includes(key),
      ),
    ),
  )
  .annotate({
    description: 'Examples of animal, person, folder, and comment structures with self-references.',
  })
