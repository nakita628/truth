import * as z from 'zod'

const CodeSchema = z.string().min(1)

const PersonSchema = z.object({ name: z.string() })

const TagsSchema = z.array(z.string()).max(3)

export const RefSiblingsSchema = z.object({
  tags: z.intersection(TagsSchema, z.array(z.any()).min(1)).exactOptional(),
  code: z
    .intersection(
      CodeSchema,
      z
        .any()
        .refine((val) => typeof val !== 'string' || globalThis.Array.from(val).length <= 3, {
          error: 'At most 3 characters',
        }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  owner: z.intersection(PersonSchema, z.object({ email: z.string() })).exactOptional(),
  leaves: z.intersection(TagsSchema, z.array(CodeSchema).max(2)).exactOptional(),
  plain: CodeSchema.meta({
    description: 'A type alone is not read as a keyword beside the reference',
  }).exactOptional(),
  optionalOwner: PersonSchema.nullable()
    .meta({ description: 'Described and nullable only' })
    .exactOptional(),
})

export type RefSiblings = z.infer<typeof RefSiblingsSchema>
