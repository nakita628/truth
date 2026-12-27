import * as v from 'valibot'

const IdSchema = v.pipe(
  v.union([v.bigint(), v.pipe(v.number(), v.integer()), v.pipe(v.string(), v.regex(/^-?\d+$/))]),
  v.transform((input) => globalThis.BigInt(input)),
  v.minValue(-9223372036854775808n),
  v.maxValue(9223372036854775807n),
)

const ModeSchema = v.picklist(['draft', 'publish'])

const NoteSchema = v.nullable(v.string())

export const CommandSchema = v.object({
  either: v.exactOptional(
    v.union([
      v.object({ mode: v.intersect([ModeSchema, v.literal('draft')]) }),
      v.object({ mode: v.intersect([ModeSchema, v.literal('publish')]), title: v.string() }),
    ]),
  ),
  mode: v.exactOptional(v.intersect([ModeSchema, v.literal('draft')])),
  id: v.exactOptional(
    v.pipe(
      v.union([
        v.bigint(),
        v.pipe(v.number(), v.integer()),
        v.pipe(v.string(), v.regex(/^-?\d+$/)),
      ]),
      v.transform((input) => globalThis.BigInt(input)),
      v.literal(5n),
    ),
  ),
  none: v.exactOptional(v.intersect([NoteSchema, v.null()])),
})

export type Command = v.InferOutput<typeof CommandSchema>
