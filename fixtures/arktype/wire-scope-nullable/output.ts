import { scope, type } from 'arktype'

const $ = scope({
  CodeSchema: "'a' | 'b'",
  TagSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  QuerySchema: () =>
    $.type([
      [
        'object',
        '=>',
        (data) =>
          typeof data === 'object' && data !== null && !globalThis.Array.isArray(data)
            ? globalThis.Object.assign(globalThis.Object.create(null), data)
            : data,
      ],
      '|>',
      {
        'picked?': type('unknown').pipe(
          (data) => (data === 'null' ? null : data),
          (() => {
            let branches: readonly ((data: unknown) => unknown)[] | undefined
            return type('unknown').pipe((data, ctx): unknown => {
              branches ??= [
                type('string').pipe((data, ctx) => {
                  const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                    ? globalThis.Number(data)
                    : globalThis.Number.NaN
                  return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
                }),
                type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
                  /^(?:true|1|yes|on|y|enabled)$/i.test(data),
                ),
                $.type([
                  ['unknown', '=>', (data) => (data === 'null' ? null : data)],
                  '|>',
                  'null',
                ]),
              ]
              for (const branch of branches) {
                const out = branch(data)
                if (!(out instanceof type.errors)) return out
              }
              return ctx.error('one of the members')
            })
          })(),
        ),
        'typed?': type('unknown').pipe(
          (data) => (data === 'null' ? null : data),
          type('unknown').pipe((data, ctx) => {
            if (data === null) return null
            for (const branch of [
              type('string').pipe((data, ctx) => {
                const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                  ? globalThis.Number(data)
                  : globalThis.Number.NaN
                return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
              }),
              type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
                /^(?:true|1|yes|on|y|enabled)$/i.test(data),
              ),
            ]) {
              const out = branch(data)
              if (!(out instanceof type.errors)) return out
            }
            return ctx.error('one of the members')
          }),
        ),
        'either?': type('unknown').pipe(
          (data) => (data === 'null' ? null : data),
          type('unknown').pipe((data, ctx) => {
            if (data === null) return null
            for (const branch of [
              type('string').pipe((data, ctx) => {
                const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                  ? globalThis.Number(data)
                  : globalThis.Number.NaN
                return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
              }),
              type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
                /^(?:true|1|yes|on|y|enabled)$/i.test(data),
              ),
            ]) {
              const out = branch(data)
              if (!(out instanceof type.errors)) return out
            }
            return ctx.error('one of the members')
          }),
        ),
        'sibling?': type('unknown').pipe(
          (data) => (data === 'null' ? null : data),
          type('unknown').pipe((data, ctx) => {
            for (const branch of [
              type('string').pipe((data, ctx) => {
                const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                  ? globalThis.Number(data)
                  : globalThis.Number.NaN
                return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
              }),
              type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
                /^(?:true|1|yes|on|y|enabled)$/i.test(data),
              ),
            ]) {
              const out = branch(data)
              if (!(out instanceof type.errors)) return out
            }
            return ctx.error('one of the members')
          }),
        ),
        'coded?': (() => {
          let branches: readonly ((data: unknown) => unknown)[] | undefined
          return type('unknown').pipe((data, ctx): unknown => {
            branches ??= [
              $.type('CodeSchema'),
              type('string').pipe((data, ctx) => {
                const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                  ? globalThis.Number(data)
                  : globalThis.Number.NaN
                return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
              }),
            ]
            for (const branch of branches) {
              const out = branch(data)
              if (!(out instanceof type.errors)) return out
            }
            return ctx.error('one of the members')
          })
        })(),
        'constructor?': 'string',
        'branded?': [
          ['unknown', '=>', (data) => (data === 'null' ? null : data)],
          '|>',
          () =>
            $.type([
              [
                'unknown',
                '=>',
                (data) =>
                  data === undefined || data === null || globalThis.Array.isArray(data)
                    ? data
                    : [data],
              ],
              '|>',
              'TagSchema[] | null',
            ]).brand('Tags'),
        ],
        'fixed?': () =>
          $.type([
            [
              'unknown',
              '=>',
              (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
            ],
            '|>',
            'TagSchema[]',
          ]).readonly(),
      },
    ]).pipe((data) => ({ ...data })),
})

const types = $.export()

export const QuerySchema = types.QuerySchema

export type Query = typeof QuerySchema.infer
