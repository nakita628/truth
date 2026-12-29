import * as v from 'valibot'

const CodeSchema = v.pipe(v.string(), v.minCodePoints(1))

const PersonSchema = v.object({ name: v.string() })

const TagsSchema = v.pipe(v.array(v.string()), v.maxLength(3))

export const RefSiblingsSchema = v.object({
  tags: v.exactOptional(v.intersect([TagsSchema, v.pipe(v.array(v.any()), v.minLength(1))])),
  code: v.exactOptional(
    v.intersect([
      CodeSchema,
      v.pipe(
        v.unknown(),
        v.check(
          (input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 3,
          'At most 3 characters',
        ),
      ),
    ]),
  ),
  owner: v.exactOptional(v.intersect([PersonSchema, v.object({ email: v.string() })])),
  leaves: v.exactOptional(v.intersect([TagsSchema, v.pipe(v.array(CodeSchema), v.maxLength(2))])),
  plain: v.exactOptional(
    v.pipe(CodeSchema, v.description('A type alone is not read as a keyword beside the reference')),
  ),
  optionalOwner: v.exactOptional(
    v.pipe(v.nullable(PersonSchema), v.description('Described and nullable only')),
  ),
})

export type RefSiblings = v.InferOutput<typeof RefSiblingsSchema>
