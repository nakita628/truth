import * as v from 'valibot'

type _Tagged = {
  byRef?: _A | _B
  inline?: { __proto__?: 'A'; x?: string } | { __proto__?: 'B'; y?: number }
}

type _A = { __proto__?: 'A'; x?: string }

type _B = { y?: number }

const A: v.GenericSchema<unknown, _A> = v.partial(v.strictObject({ x: v.string() }))

const B: v.GenericSchema<unknown, _B> = v.partial(v.object({ y: v.number() }))

export const Tagged: v.GenericSchema<unknown, _Tagged> = v.partial(
  v.object({
    byRef: v.union([
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            typeof input === 'object' &&
            input !== null &&
            !Array.isArray(input) &&
            Object.hasOwn(input, '__proto__') &&
            ['A'].includes(Object.getOwnPropertyDescriptor(input, '__proto__')?.value),
          'Invalid __proto__: expected "A"',
        ),
        v.transform((input) =>
          typeof input === 'object' &&
          input !== null &&
          !Array.isArray(input) &&
          Object.hasOwn(input, '__proto__')
            ? Object.fromEntries(Object.entries(input).filter(([key]) => key !== '__proto__'))
            : input,
        ),
        v.lazy(() => A),
      ),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            typeof input === 'object' &&
            input !== null &&
            !Array.isArray(input) &&
            Object.hasOwn(input, '__proto__') &&
            ['B'].includes(Object.getOwnPropertyDescriptor(input, '__proto__')?.value),
          'Invalid __proto__: expected "B"',
        ),
        v.transform((input) =>
          typeof input === 'object' &&
          input !== null &&
          !Array.isArray(input) &&
          Object.hasOwn(input, '__proto__')
            ? Object.fromEntries(Object.entries(input).filter(([key]) => key !== '__proto__'))
            : input,
        ),
        v.lazy(() => B),
      ),
    ]),
    inline: v.union([
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            typeof input === 'object' &&
            input !== null &&
            !Array.isArray(input) &&
            Object.hasOwn(input, '__proto__') &&
            ['A'].includes(Object.getOwnPropertyDescriptor(input, '__proto__')?.value),
          'Invalid __proto__: expected "A"',
        ),
        v.transform((input) =>
          typeof input === 'object' &&
          input !== null &&
          !Array.isArray(input) &&
          Object.hasOwn(input, '__proto__')
            ? Object.fromEntries(Object.entries(input).filter(([key]) => key !== '__proto__'))
            : input,
        ),
        v.partial(v.object({ x: v.string() })),
      ),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            typeof input === 'object' &&
            input !== null &&
            !Array.isArray(input) &&
            Object.hasOwn(input, '__proto__') &&
            ['B'].includes(Object.getOwnPropertyDescriptor(input, '__proto__')?.value),
          'Invalid __proto__: expected "B"',
        ),
        v.transform((input) =>
          typeof input === 'object' &&
          input !== null &&
          !Array.isArray(input) &&
          Object.hasOwn(input, '__proto__')
            ? Object.fromEntries(Object.entries(input).filter(([key]) => key !== '__proto__'))
            : input,
        ),
        v.partial(v.object({ y: v.number() })),
      ),
    ]),
  }),
)

export type TaggedOutput = v.InferOutput<typeof Tagged>
