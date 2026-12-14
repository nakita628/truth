import * as v from 'valibot'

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

const Code: v.GenericSchema<unknown, _Code> = v.pipe(v.string(), v.minCodePoints(1))

const Person: v.GenericSchema<unknown, _Person> = v.object({ name: v.string() })

const Tags: v.GenericSchema<unknown, _Tags> = v.pipe(v.array(v.string()), v.maxLength(3))

export const RefSiblings: v.GenericSchema<unknown, _RefSiblings> = v.object({
  tags: v.exactOptional(
    v.intersect([v.lazy(() => Tags), v.pipe(v.array(v.any()), v.minLength(1))]),
  ),
  code: v.exactOptional(
    v.intersect([
      v.lazy(() => Code),
      v.pipe(
        v.any(),
        v.check(
          (input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 3,
          'At most 3 characters',
        ),
      ),
    ]),
  ),
  owner: v.exactOptional(v.intersect([v.lazy(() => Person), v.object({ email: v.string() })])),
  leaves: v.exactOptional(
    v.intersect([v.lazy(() => Tags), v.pipe(v.array(v.lazy(() => Code)), v.maxLength(2))]),
  ),
  plain: v.exactOptional(
    v.pipe(
      v.lazy(() => Code),
      v.description('A type alone is not read as a keyword beside the reference'),
    ),
  ),
  optionalOwner: v.exactOptional(
    v.pipe(v.nullable(v.lazy(() => Person)), v.description('Described and nullable only')),
  ),
})

export type RefSiblingsOutput = v.InferOutput<typeof RefSiblings>
