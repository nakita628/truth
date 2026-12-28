import * as v from 'valibot'

export const LabelSchema = v.object({
  one: v.exactOptional(v.literal('it\'s "a"\n\\')),
  mixed: v.exactOptional(v.union([v.literal('it\'s "a"\n\\'), v.literal(1)])),
  listed: v.exactOptional(
    v.union([
      v.custom<['it\'s "a"\n\\']>(
        (input) =>
          globalThis.Array.isArray(input) && input.length === 1 && input[0] === 'it\'s "a"\n\\',
      ),
      v.literal(1),
    ]),
  ),
  constant: v.exactOptional(v.literal('it\'s "a"\n\\')),
  lines: v.exactOptional(v.picklist(['a\nb', 'c'])),
  line: v.exactOptional(v.literal('a\nb')),
  branded: v.exactOptional(v.pipe(v.string(), v.brand('it\'s "a"\n\\'))),
  tagged: v.exactOptional(
    v.variant('it\'s "a"\n\\', [
      v.object({ 'it\'s "a"\n\\': v.literal('a') }),
      v.object({ 'it\'s "a"\n\\': v.literal('b') }),
    ]),
  ),
})

export type Label = v.InferOutput<typeof LabelSchema>
