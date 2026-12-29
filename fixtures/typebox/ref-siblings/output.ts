import { Type, type Static } from 'typebox'

const CodeSchema = Type.String({ minLength: 1 })

const PersonSchema = Type.Object({ name: Type.String() })

const TagsSchema = Type.Array(Type.String(), { maxItems: 3 })

export const RefSiblingsSchema = Type.Object({
  tags: Type.Optional(Type.Intersect([TagsSchema, Type.Array(Type.Any(), { minItems: 1 })])),
  code: Type.Optional(
    Type.Intersect([
      CodeSchema,
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Unknown()),
          Type.String({ maxLength: 3, errorMessage: { maxLength: 'At most 3 characters' } }),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
  owner: Type.Optional(Type.Intersect([PersonSchema, Type.Object({ email: Type.String() })])),
  leaves: Type.Optional(Type.Intersect([TagsSchema, Type.Array(CodeSchema, { maxItems: 2 })])),
  plain: Type.Optional(
    Type.Intersect([CodeSchema], {
      description: 'A type alone is not read as a keyword beside the reference',
    }),
  ),
  optionalOwner: Type.Optional(
    Type.Union([
      Type.Intersect([PersonSchema], { description: 'Described and nullable only' }),
      Type.Null(),
    ]),
  ),
})

export type RefSiblings = Static<typeof RefSiblingsSchema>
