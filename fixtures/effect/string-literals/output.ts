import { Schema } from 'effect'

export const LabelSchema = Schema.Struct({
  one: Schema.optionalKey(Schema.Literal('it\'s "a"\n\\')),
  mixed: Schema.optionalKey(Schema.Literals(['it\'s "a"\n\\', 1])),
  listed: Schema.optionalKey(
    Schema.declare(
      (input: unknown): input is ['it\'s "a"\n\\'] | 1 =>
        (globalThis.Array.isArray(input) && input.length === 1 && input[0] === 'it\'s "a"\n\\') ||
        input === 1,
    ),
  ),
  constant: Schema.optionalKey(Schema.Literal('it\'s "a"\n\\')),
  lines: Schema.optionalKey(Schema.Literals(['a\nb', 'c'])),
  line: Schema.optionalKey(Schema.Literal('a\nb')),
  branded: Schema.optionalKey(Schema.String.pipe(Schema.brand('it\'s "a"\n\\'))),
  tagged: Schema.optionalKey(
    Schema.Union([
      Schema.Struct({ 'it\'s "a"\n\\': Schema.Literal('a') }),
      Schema.Struct({ 'it\'s "a"\n\\': Schema.Literal('b') }),
    ]),
  ),
})

export type Label = typeof LabelSchema.Type
