import { scope, type } from 'arktype'

const types = scope({
  NameSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  FolderSchema: [
    { name: 'NameSchema', 'folders?': 'FolderSchema[]' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const FolderSchema = types.FolderSchema

export type Folder = typeof FolderSchema.infer
