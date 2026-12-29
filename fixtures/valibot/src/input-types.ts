// The input type of a generated schema is the type a contract client (oRPC, tRPC) gives the value
// it passes. Only the type checker can see it, so `tsc` checks this file (the tsconfig's `files`)
// and a test does not (#873).
import type * as v from 'valibot'

import type { IdsSchema } from '../param-json-content-empty/output'
import type { SearchSchema } from '../param-json-content-property/output'
import type { PayloadSchema } from '../param-json-content/output'
import type { QuerySchema } from '../param-json-content-text/output'

// A parameter read as JSON takes the value of its schema, not `unknown`.
export const payload: v.InferInput<typeof PayloadSchema> = { id: 1, tags: ['a'] }
// @ts-expect-error the JSON text of an object is no value of it
export const payloadText: v.InferInput<typeof PayloadSchema> = '{"id":1}'
export const query: v.InferInput<typeof QuerySchema> = 'abc'
// @ts-expect-error a string schema takes a string
export const queryNumber: v.InferInput<typeof QuerySchema> = 1

// With `allowEmptyValue`, the input is still the value: a client leaves an absent value out.
export const ids: v.InferInput<typeof IdsSchema> = [1]
// @ts-expect-error the empty value reads as an absent one, which a required list refuses
export const emptyIds: v.InferInput<typeof IdsSchema> = ''
// @ts-expect-error an element is an integer
export const idsText: v.InferInput<typeof IdsSchema> = ['1']

// A property read as JSON takes the value of its schema too.
export const search: v.InferInput<typeof SearchSchema> = { filter: { q: 'a' } }
// @ts-expect-error the JSON text of an object is no value of it
export const searchText: v.InferInput<typeof SearchSchema> = { filter: '{"q":"a"}' }
