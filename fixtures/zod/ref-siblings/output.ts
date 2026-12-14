import * as z from 'zod'

type _RefSiblings = {
  tags?: _Tags & unknown[]
  code?: _Code & unknown
  owner?: _Person & { email: string }
  leaves?: _Tags & _Code[]
  plain?: _Code
  optionalOwner?: _Person | null
}

type _Code = string

type _Person = { name: string }

type _Tags = string[]

const Code: z.ZodType<_Code> = z.string().min(1)

const Person: z.ZodType<_Person> = z.object({ name: z.string() })

const Tags: z.ZodType<_Tags> = z.array(z.string()).max(3)

export const RefSiblings: z.ZodType<_RefSiblings> = z.object({
  tags: z
    .intersection(
      z.lazy(() => Tags),
      z.array(z.any()).min(1),
    )
    .exactOptional(),
  code: z
    .intersection(
      z.lazy(() => Code),
      z
        .any()
        .refine((val) => typeof val !== 'string' || globalThis.Array.from(val).length <= 3, {
          error: 'At most 3 characters',
        }),
    )
    .exactOptional(),
  owner: z
    .intersection(
      z.lazy(() => Person),
      z.object({ email: z.string() }),
    )
    .exactOptional(),
  leaves: z
    .intersection(
      z.lazy(() => Tags),
      z.array(z.lazy(() => Code)).max(2),
    )
    .exactOptional(),
  plain: z
    .lazy(() => Code)
    .meta({ description: 'A type alone is not read as a keyword beside the reference' })
    .exactOptional(),
  optionalOwner: z
    .lazy(() => Person)
    .nullable()
    .meta({ description: 'Described and nullable only' })
    .exactOptional(),
})

export type RefSiblings = z.infer<typeof RefSiblings>
