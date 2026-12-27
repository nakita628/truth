import * as z from 'zod'

type Node = [(string | undefined)?, (Node | undefined)?]

const NodeSchema: z.ZodType<Node> = z.tuple([
  z.string().optional(),
  z.lazy(() => NodeSchema).optional(),
])

export const TuplesSchema = z.object({
  open: z.tuple([z.string().optional(), z.int().optional()], z.unknown()).exactOptional(),
  rest: z.tuple([z.string().optional()], z.boolean()).exactOptional(),
  closed: z.tuple([z.string().optional(), z.int().optional()]).exactOptional(),
  pair: z.tuple([z.string(), z.int()]).exactOptional(),
  atLeast: z.tuple([z.string(), z.int().optional()], z.unknown()).exactOptional(),
  long: z
    .tuple([z.string()], z.unknown())
    .check((ctx) => {
      const val = ctx.value
      if (!(val.length >= 2)) {
        ctx.issues.push({
          code: 'too_small',
          origin: 'array',
          minimum: 2,
          inclusive: true,
          input: val,
          continue: true,
        })
      }
    })
    .check((ctx) => {
      const val = ctx.value
      if (!(val.length <= 3)) {
        ctx.issues.push({
          code: 'too_big',
          origin: 'array',
          maximum: 3,
          inclusive: true,
          input: val,
          continue: true,
        })
      }
    })
    .exactOptional(),
  tree: NodeSchema.exactOptional(),
})

export type Tuples = z.infer<typeof TuplesSchema>
