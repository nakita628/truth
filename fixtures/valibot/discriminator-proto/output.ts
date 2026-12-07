import * as v from 'valibot'

type _Tagged = _A | _B

type _A = { x?: string }

type _B = { y?: number }

const A: v.GenericSchema<unknown, _A> = v.partial(v.object({ x: v.string() }))

const B: v.GenericSchema<unknown, _B> = v.partial(v.object({ y: v.number() }))

export const Tagged: v.GenericSchema<unknown, _Tagged> = v.union([
  v.pipe(
    v.unknown(),
    v.check(
      (input) =>
        typeof input === 'object' &&
        input !== null &&
        Object.hasOwn(input, '__proto__') &&
        ['A'].includes(Object.getOwnPropertyDescriptor(input, '__proto__')?.value),
    ),
    v.lazy(() => A),
  ),
  v.pipe(
    v.unknown(),
    v.check(
      (input) =>
        typeof input === 'object' &&
        input !== null &&
        Object.hasOwn(input, '__proto__') &&
        ['B'].includes(Object.getOwnPropertyDescriptor(input, '__proto__')?.value),
    ),
    v.lazy(() => B),
  ),
])

export type TaggedOutput = v.InferOutput<typeof Tagged>
