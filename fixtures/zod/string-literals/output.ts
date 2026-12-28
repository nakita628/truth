import * as z from 'zod'

export const LabelSchema = z.object({
  one: z.literal('it\'s "a"\n\\').exactOptional(),
  mixed: z.union([z.literal('it\'s "a"\n\\'), z.literal(1)]).exactOptional(),
  listed: z.union([z.tuple([z.literal('it\'s "a"\n\\')]), z.literal(1)]).exactOptional(),
  constant: z.literal('it\'s "a"\n\\').exactOptional(),
  lines: z.enum(['a\nb', 'c']).exactOptional(),
  line: z.literal('a\nb').exactOptional(),
  branded: z.string().brand<'it\'s "a"\n\\'>().exactOptional(),
  tagged: z
    .discriminatedUnion('it\'s "a"\n\\', [
      z.object({ 'it\'s "a"\n\\': z.literal('a') }),
      z.object({ 'it\'s "a"\n\\': z.literal('b') }),
    ])
    .exactOptional(),
})

export type Label = z.infer<typeof LabelSchema>
