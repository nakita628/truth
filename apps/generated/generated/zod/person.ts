import * as z from 'zod'

const AnimalSchema = z.strictObject({
  name: z.string(),
  species: z.string(),
  get offspring() {
    return z.array(AnimalSchema).exactOptional()
  },
})

const CommentSchema = z.strictObject({
  author: z.string(),
  text: z.string(),
  get replies() {
    return z.array(CommentSchema).exactOptional()
  },
})

const FolderSchema = z.strictObject({
  name: z.string(),
  get children() {
    return z.array(FolderSchema).exactOptional()
  },
})

const PersonSchema = z.strictObject({
  name: z.string(),
  position: z.string(),
  get subordinates() {
    return z.array(PersonSchema).exactOptional()
  },
})

export const SelfReferencingEntitiesSchema = z
  .strictObject({
    animal: AnimalSchema.exactOptional(),
    person: PersonSchema.exactOptional(),
    folder: FolderSchema.exactOptional(),
    comment: CommentSchema.exactOptional(),
  })
  .meta({
    description: 'Examples of animal, person, folder, and comment structures with self-references.',
  })
