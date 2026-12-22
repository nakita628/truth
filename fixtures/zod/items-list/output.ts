import * as z from 'zod'

export const ListsSchema = z.object({
  pair: z.tuple([z.string().optional(), z.int().optional()], z.boolean()).exactOptional(),
  open: z.tuple([z.string().optional(), z.int().optional()], z.unknown()).exactOptional(),
  closed: z.tuple([z.string().optional(), z.int().optional()]).exactOptional(),
  rest: z.tuple([z.string().optional()], z.int()).exactOptional(),
  filled: z
    .tuple([z.string().optional(), z.int().optional()], z.unknown())
    .default(['a', 1])
    .exactOptional(),
})

export type Lists = z.infer<typeof ListsSchema>
