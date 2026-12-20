import { Type, type Static } from 'typebox'

const Code = Type.String({ minLength: 1 })

const Person = Type.Object({ name: Type.String() })

const Tags = Type.Array(Type.String(), { maxItems: 3 })

export const RefSiblings = Type.Object({
  tags: Type.Optional(Type.Intersect([Tags, Type.Array(Type.Any(), { minItems: 1 })])),
  code: Type.Optional(
    Type.Intersect([
      Code,
      Type.Unsafe<any>(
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
  owner: Type.Optional(Type.Intersect([Person, Type.Object({ email: Type.String() })])),
  leaves: Type.Optional(Type.Intersect([Tags, Type.Array(Code, { maxItems: 2 })])),
  plain: Type.Optional(
    Type.Intersect([Code], {
      description: 'A type alone is not read as a keyword beside the reference',
    }),
  ),
  optionalOwner: Type.Optional(
    Type.Union([
      Type.Intersect([Person], { description: 'Described and nullable only' }),
      Type.Null(),
    ]),
  ),
})

export type RefSiblings = Static<typeof RefSiblings>
