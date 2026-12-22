import { scope } from 'arktype'

const types = scope({
  ComparisonSchema: { type: "'eq' | 'ne'", key: 'string' },
  CompoundSchema: { type: "'and' | 'or'" },
  FilterSchema: [
    ['ComparisonSchema', '&', { type: "'eq' | 'ne'" }],
    '|',
    ['CompoundSchema', '&', { type: "'and' | 'or'" }],
  ],
}).export()

export const FilterSchema = types.FilterSchema

export type Filter = typeof FilterSchema.infer
