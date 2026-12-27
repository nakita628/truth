import { scope, type } from 'arktype'

const types = scope({
  IdSchema: type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  ModeSchema: "'draft' | 'publish'",
  NoteSchema: 'string | null',
  CommandSchema: [
    {
      'either?': [
        { mode: "ModeSchema & 'draft'" },
        '|',
        { mode: "ModeSchema & 'publish'", title: 'string' },
      ],
      'mode?': "ModeSchema & 'draft'",
      'id?': type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .to('5n'),
      'none?': 'NoteSchema & null',
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const CommandSchema = types.CommandSchema

export type Command = typeof CommandSchema.infer
