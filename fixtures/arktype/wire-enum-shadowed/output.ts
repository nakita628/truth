// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import { scope, type } from 'arktype'

const $ = scope({
  LevelSchema: type('string')
    .pipe((data) => (data === '2' ? 2 : data))
    .to("'1' | 1 | 2"),
  QuerySchema: {
    'level?': type('string')
      .pipe((data) => (data === '2' ? 2 : data))
      .to("'1' | 1 | 2"),
    'flag?': "'true' | true",
    'ref?': 'LevelSchema',
    'wrapped?': 'LevelSchema',
    'union?': (() => {
      let branches: readonly ((data: unknown) => unknown)[] | undefined
      return type('unknown').pipe((data, ctx): unknown => {
        branches ??= [
          $.type('LevelSchema'),
          type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
            /^(?:true|1|yes|on|y|enabled)$/i.test(data),
          ),
        ]
        for (const branch of branches) {
          const out = branch(data)
          if (!(out instanceof type.errors)) return out
        }
        return ctx.error('one of the members')
      })
    })(),
  },
})

const types = $.export()

export const QuerySchema = types.QuerySchema

export type Query = typeof QuerySchema.infer
