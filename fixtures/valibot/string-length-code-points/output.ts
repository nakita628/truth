import * as v from 'valibot'

type _Lengths = {
  max?: string
  min?: string
  nonEmpty?: string
  empty?: string
  exact?: string
  messages?: string
  member?: _Text & unknown
}

type _Text = string

const Text: v.GenericSchema<unknown, _Text> = v.string()

export const Lengths: v.GenericSchema<unknown, _Lengths> = v.object({
  max: v.exactOptional(v.pipe(v.string(), v.maxCodePoints(1))),
  min: v.exactOptional(v.pipe(v.string(), v.minCodePoints(2))),
  nonEmpty: v.exactOptional(v.pipe(v.string(), v.minCodePoints(1))),
  empty: v.exactOptional(v.pipe(v.string(), v.maxCodePoints(0))),
  exact: v.exactOptional(v.pipe(v.string(), v.codePoints(2))),
  messages: v.exactOptional(
    v.pipe(v.string(), v.minCodePoints(2, 'too short'), v.maxCodePoints(3, 'too long')),
  ),
  member: v.exactOptional(
    v.intersect([
      v.lazy(() => Text),
      v.pipe(
        v.any(),
        v.check((input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 1),
      ),
    ]),
  ),
})

export type LengthsOutput = v.InferOutput<typeof Lengths>
