import * as v from 'valibot'

type Animal = { name: string; species: string; offspring?: Animal[] }

const AnimalSchema: v.GenericSchema<unknown, Animal> = v.strictObject({
  name: v.string(),
  species: v.string(),
  offspring: v.exactOptional(v.array(v.lazy(() => AnimalSchema))),
})

type Comment = { author: string; text: string; replies?: Comment[] }

const CommentSchema: v.GenericSchema<unknown, Comment> = v.strictObject({
  author: v.string(),
  text: v.string(),
  replies: v.exactOptional(v.array(v.lazy(() => CommentSchema))),
})

type Folder = { name: string; children?: Folder[] }

const FolderSchema: v.GenericSchema<unknown, Folder> = v.strictObject({
  name: v.string(),
  children: v.exactOptional(v.array(v.lazy(() => FolderSchema))),
})

type Person = { name: string; position: string; subordinates?: Person[] }

const PersonSchema: v.GenericSchema<unknown, Person> = v.strictObject({
  name: v.string(),
  position: v.string(),
  subordinates: v.exactOptional(v.array(v.lazy(() => PersonSchema))),
})

export const SelfReferencingEntitiesSchema = v.pipe(
  v.strictObject({
    animal: v.exactOptional(AnimalSchema),
    person: v.exactOptional(PersonSchema),
    folder: v.exactOptional(FolderSchema),
    comment: v.exactOptional(CommentSchema),
  }),
  v.description('Examples of animal, person, folder, and comment structures with self-references.'),
)
