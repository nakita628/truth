import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../adapter/index.js'
import { makeHeadersDeclarations } from '../generator/components/headers.js'
import { makeResponsesDeclarations } from '../generator/components/responses.js'
import { makeSchemaDeclarations } from '../generator/components/schemas.js'
import type { Components, Schema } from '../openapi/index.js'
import { assertAcyclicSchema } from './cycle.js'

const zod = makeAdapter('zod')

function circular() {
  const schema: { type: string; properties: { [k: string]: unknown } } = {
    type: 'object',
    properties: {},
  }
  schema.properties['a/b'] = { type: 'array', items: schema }
  return schema
}

describe('assertAcyclicSchema (#244)', () => {
  it('names the slot and the pointer of the back edge', () => {
    expect(() => {
      assertAcyclicSchema(circular(), 'components.headers.X')
    }).toThrow(
      "components.headers.X: the schema refers back to itself as an object at '/properties/a~1b/items'.",
    )
  })

  it('accepts a value shared between two places', () => {
    const shared = { type: 'string' }
    expect(() => {
      assertAcyclicSchema({ properties: { a: shared, b: shared } }, 'components.schemas.S')
    }).not.toThrow()
  })

  it('finds a cycle through an annotation too, which oas-truth would follow', () => {
    const schema: { [k: string]: unknown } = { type: 'object' }
    schema['x-parent'] = schema
    expect(() => {
      assertAcyclicSchema(schema, 'components.schemas.S')
    }).toThrow(
      "components.schemas.S: the schema refers back to itself as an object at '/x-parent'.",
    )
  })

  it('names the component and the place of a circular response schema', () => {
    const schema: { [k: string]: unknown } = { type: 'object' }
    schema.properties = { next: schema }
    const components = {
      responses: { Ok: { description: 'ok', content: { 'application/json': { schema } } } },
    } as unknown as Components
    expect(() => makeResponsesDeclarations(components, zod)).toThrow(
      "components.responses.Ok.content.application/json.schema: the schema refers back to itself as an object at '/properties/next'.",
    )
  })

  it('stops a circular header or component schema with that error, not a stack overflow', () => {
    const headers = { headers: { X: { schema: circular() } } } as unknown as Components
    expect(() => makeHeadersDeclarations(headers, zod)).toThrow(/^components\.headers\.X: /u)
    const schemas = { S: circular() } as unknown as { readonly [k: string]: Schema }
    expect(() => makeSchemaDeclarations(schemas, zod)).toThrow(/^components\.schemas\.S: /u)
  })
})
