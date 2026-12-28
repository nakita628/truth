import { scope } from 'arktype'

const types = scope({
  MNSchema: 'number.integer',
  PetsDogSchema: 'string',
  P1qSchema: 'boolean',
  TreeNodeSchema: [
    { 'next?': 'TreeNodeSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  OwnerSchema: [
    {
      'pet?': 'PetsDogSchema',
      'code?': 'MNSchema',
      'flag?': 'P1qSchema',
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

export const OwnerSchema = types.OwnerSchema

export type Owner = typeof OwnerSchema.infer
