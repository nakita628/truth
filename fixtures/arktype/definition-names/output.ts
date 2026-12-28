import { scope, type } from 'arktype'

const types = scope({
  _2FaSchema: 'number.integer',
  Address2Schema: [
    { 'street?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Address2SchemaSchema: 'string',
  TreeNodeSchema: [
    { 'children?': 'TreeNodeSchema[]' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  UserNameSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  AccountHolderSchema: [
    {
      name: 'UserNameSchema',
      'code?': '_2FaSchema',
      'home?': 'Address2Schema',
      'work?': 'Address2SchemaSchema',
      'tree?': 'TreeNodeSchema',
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

export const AccountHolderSchema = types.AccountHolderSchema

export type AccountHolder = typeof AccountHolderSchema.infer
