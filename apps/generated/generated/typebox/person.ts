import { Type, type Static } from 'typebox'

export const SelfReferencingEntitiesSchema = Type.Cyclic(
  {
    AnimalSchema: Type.Object(
      {
        name: Type.String(),
        species: Type.String(),
        offspring: Type.Optional(Type.Array(Type.Ref('AnimalSchema'))),
      },
      { additionalProperties: false },
    ),
    CommentSchema: Type.Object(
      {
        author: Type.String(),
        text: Type.String(),
        replies: Type.Optional(Type.Array(Type.Ref('CommentSchema'))),
      },
      { additionalProperties: false },
    ),
    FolderSchema: Type.Object(
      { name: Type.String(), children: Type.Optional(Type.Array(Type.Ref('FolderSchema'))) },
      { additionalProperties: false },
    ),
    PersonSchema: Type.Object(
      {
        name: Type.String(),
        position: Type.String(),
        subordinates: Type.Optional(Type.Array(Type.Ref('PersonSchema'))),
      },
      { additionalProperties: false },
    ),
    SelfReferencingEntitiesSchema: Type.Object(
      {
        animal: Type.Optional(Type.Ref('AnimalSchema')),
        person: Type.Optional(Type.Ref('PersonSchema')),
        folder: Type.Optional(Type.Ref('FolderSchema')),
        comment: Type.Optional(Type.Ref('CommentSchema')),
      },
      {
        additionalProperties: false,
        description:
          'Examples of animal, person, folder, and comment structures with self-references.',
      },
    ),
  },
  'SelfReferencingEntitiesSchema',
)
