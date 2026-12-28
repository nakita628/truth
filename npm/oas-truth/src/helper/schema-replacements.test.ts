import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../adapter/index.js'
import { makeSchemaReplacements } from './schema-replacements.js'

describe('makeSchemaReplacements detection', () => {
  it('replaces an inline schema under a `schema` key', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const inline = { type: 'string' }
    const map = makeSchemaReplacements(
      { content: { 'application/json': { schema: inline } } },
      adapter,
    )
    expect(map.size).toBe(1)
    expect(map.get(inline)).toBe('EXPR')
  })

  it('detects each inline-schema keyword (properties/items/oneOf/anyOf/allOf/enum)', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    for (const inline of [
      { properties: {} },
      { items: {} },
      { oneOf: [] },
      { anyOf: [] },
      { allOf: [] },
      { enum: [] },
    ]) {
      const map = makeSchemaReplacements({ schema: inline }, adapter)
      expect(map.size).toBe(1)
      expect(map.get(inline)).toBe('EXPR')
    }
  })

  it('maps a $ref schema to its schema identifier (not the adapter expression)', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const ref = { $ref: '#/components/schemas/X' }
    const map = makeSchemaReplacements({ schema: ref }, adapter)
    expect(map.size).toBe(1)
    expect(map.get(ref)).toBe('XSchema')
  })

  it('does not map a non-schema $ref', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    expect(
      makeSchemaReplacements({ schema: { $ref: '#/components/responses/X' } }, adapter).size,
    ).toBe(0)
  })

  it('passes the slot so a host can wrap only response content', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
      wrapSchema: (expr: string, slot?: string) =>
        slot === 'response-content' ? `resolver(${expr})` : expr,
    }
    const content = { type: 'string' }
    const header = { type: 'integer' }
    const map = makeSchemaReplacements(
      {
        content: { 'application/json': { schema: content } },
        headers: { X: { schema: header } },
      },
      adapter,
      { slot: 'response-content' },
    )
    expect(map.get(content)).toBe('resolver(EXPR)')
    expect(map.get(header)).toBe('EXPR')
  })

  it('applies wrapSchema to inline and $ref schema slots', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
      wrapSchema: (expr: string) => `resolver(${expr})`,
    }
    const inline = { type: 'string' }
    const ref = { $ref: '#/components/schemas/User' }
    const map = makeSchemaReplacements(
      { content: { 'application/json': { schema: inline }, 'application/xml': { schema: ref } } },
      adapter,
    )
    expect(map.get(inline)).toBe('resolver(EXPR)')
    expect(map.get(ref)).toBe('resolver(UserSchema)')
  })

  it('does not replace an inline-looking object under a non-`schema` key', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    expect(makeSchemaReplacements({ foo: { type: 'string' } }, adapter).size).toBe(0)
  })

  it('does not replace an empty or keyword-less schema', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    expect(makeSchemaReplacements({ schema: {} }, adapter).size).toBe(0)
    expect(makeSchemaReplacements({ schema: { description: 'x' } }, adapter).size).toBe(0)
  })
})

describe('makeSchemaReplacements critical edge cases', () => {
  it('does not overflow the stack on a circular structure', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const node: { [key: string]: unknown } = { description: 'x' }
    node.self = node
    expect(() => makeSchemaReplacements(node, adapter)).not.toThrow()
    expect(makeSchemaReplacements(node, adapter).size).toBe(0)
  })

  it('dedupes a schema object referenced from multiple positions', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const shared = { type: 'string' }
    const map = makeSchemaReplacements(
      {
        content: { 'application/json': { schema: shared }, 'application/xml': { schema: shared } },
      },
      adapter,
    )
    expect(map.size).toBe(1)
    expect(map.get(shared)).toBe('EXPR')
  })

  it('detects a const-only schema', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const inline = { const: 'active' }
    expect(makeSchemaReplacements({ schema: inline }, adapter).get(inline)).toBe('EXPR')
  })

  it('detects a not-only schema', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const inline = { not: { type: 'string' } }
    expect(makeSchemaReplacements({ schema: inline }, adapter).get(inline)).toBe('EXPR')
  })

  it('does not detect a keyword-less schema (e.g. format-only) — known heuristic limit', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    expect(makeSchemaReplacements({ schema: { format: 'email' } }, adapter).size).toBe(0)
  })
})

describe('makeSchemaReplacements recursion', () => {
  it('collects schemas across array elements', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const a = { type: 'string' }
    const b = { type: 'number' }
    const map = makeSchemaReplacements({ items: [{ schema: a }, { schema: b }] }, adapter)
    expect(map.size).toBe(2)
    expect(map.get(a)).toBe('EXPR')
    expect(map.get(b)).toBe('EXPR')
  })

  it('collects a deeply nested schema', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const inline = { type: 'string' }
    expect(makeSchemaReplacements({ a: { b: { schema: inline } } }, adapter).get(inline)).toBe(
      'EXPR',
    )
  })

  it('collects schemas from multiple distinct positions', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const a = { type: 'string' }
    const b = { type: 'number' }
    const map = makeSchemaReplacements(
      { content: { 'application/json': { schema: a } }, headers: { X: { schema: b } } },
      adapter,
    )
    expect(map.size).toBe(2)
  })

  it('ignores null and primitive siblings', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const inline = { type: 'string' }
    const map = makeSchemaReplacements({ schema: inline, x: null, y: 5, z: 'str' }, adapter)
    expect(map.size).toBe(1)
    expect(map.get(inline)).toBe('EXPR')
  })
})

describe('makeSchemaReplacements discriminator values (#109)', () => {
  it('pins an inline discriminator member to its own values from `schemas`', () => {
    const seen: unknown[] = []
    const adapter = {
      renderImport: () => '',
      toExpression: (schema: unknown) => {
        seen.push(schema)
        return 'EXPR'
      },
      renderTypeInfer: () => '',
    }
    const inline = {
      oneOf: [{ $ref: '#/components/schemas/Eq' }],
      discriminator: { propertyName: 'type' },
    }
    const schemas = { Eq: { type: 'object', properties: { type: { const: 'eq' } } } } as const
    const map = makeSchemaReplacements(
      { content: { 'application/json': { schema: inline } } },
      adapter,
      {
        schemas,
      },
    )
    expect(map.get(inline)).toBe('EXPR')
    expect(seen).toStrictEqual([
      {
        ...inline,
        discriminator: { propertyName: 'type', mapping: { eq: '#/components/schemas/Eq' } },
      },
    ])
  })

  it('renames a nested $ref by the collision rename, as a component declaration does (#158)', () => {
    const seen: unknown[] = []
    const adapter = {
      renderImport: () => '',
      toExpression: (schema: unknown) => {
        seen.push(schema)
        return 'EXPR'
      },
      renderTypeInfer: () => '',
    }
    const inline = { type: 'array', items: { $ref: '#/components/schemas/FooBar' } }
    const schemas = { 'foo-bar': { type: 'string' }, FooBar: { type: 'number' } } as const
    makeSchemaReplacements({ content: { 'application/json': { schema: inline } } }, adapter, {
      schemas,
    })
    expect(seen).toStrictEqual([{ type: 'array', items: { $ref: '#/components/schemas/FooBar2' } }])
  })

  it('names a $ref slot by the collision rename of components.schemas (#158 review)', () => {
    const adapter = {
      renderImport: () => '',
      toExpression: () => 'EXPR',
      renderTypeInfer: () => '',
    }
    const ref = { $ref: '#/components/schemas/FooBar' }
    const schemas = { 'foo-bar': { type: 'string' }, FooBar: { type: 'number' } } as const
    const map = makeSchemaReplacements(
      { content: { 'application/json': { schema: ref } } },
      adapter,
      {
        schemas,
      },
    )
    expect(map.get(ref)).toBe('FooBar2Schema')
  })
})

describe('makeSchemaReplacements inline parameters and unread content (#301)', () => {
  const calls: unknown[][] = []
  const adapter = {
    renderImport: () => '',
    toExpression: (...args: unknown[]) => {
      calls.push(args)
      return 'EXPR'
    },
    renderTypeInfer: () => '',
  }

  it('reads an inline parameter schema with its location, style, explode and allowEmptyValue', () => {
    calls.length = 0
    const schema = { type: 'array', items: { type: 'integer' } }
    const parameter = {
      name: 'ids',
      in: 'query',
      style: 'form',
      explode: false,
      allowEmptyValue: true,
      schema,
    }
    const map = makeSchemaReplacements({ get: { parameters: [parameter] } }, adapter)
    expect(map.get(parameter)).toBe(
      '{name:"ids",in:"query",style:"form",explode:false,allowEmptyValue:true,schema:EXPR}',
    )
    expect(map.has(schema)).toBe(false)
    expect(calls).toStrictEqual([
      [schema, 'query', { style: 'form', explode: false, allowEmptyValue: true }],
    ])
  })

  it('reads a component the parameter refers to as text, as components.parameters does', () => {
    calls.length = 0
    const schema = { $ref: '#/components/schemas/Count' }
    const schemas = { Count: { type: 'integer' } } as const
    makeSchemaReplacements({ parameters: [{ name: 'n', in: 'path', schema }] }, adapter, {
      schemas,
    })
    expect(calls.map(([read, paramIn]) => [read, paramIn])).toStrictEqual([
      [{ type: 'integer' }, 'path'],
    ])
  })

  it('keys the replacement on the parameter, so a schema it shares with a body keeps its own', () => {
    calls.length = 0
    const schema = { type: 'array', items: { type: 'integer' } }
    const parameter = { name: 'ids', in: 'query', explode: false, schema }
    const map = makeSchemaReplacements(
      { parameters: [parameter], requestBody: { content: { 'application/json': { schema } } } },
      adapter,
    )
    expect(map.get(parameter)).toBe('{name:"ids",in:"query",explode:false,schema:EXPR}')
    expect(map.get(schema)).toBe('EXPR')
    expect(calls.map(([, paramIn]) => paramIn)).toStrictEqual(['query', undefined])
  })

  it('reads a typeless parameter schema too', () => {
    calls.length = 0
    const schema = { format: 'uuid' }
    makeSchemaReplacements({ parameters: [{ name: 'id', in: 'path', schema }] }, adapter)
    expect(calls).toStrictEqual([[schema, 'path', {}]])
  })

  it.each([
    [{ $ref: '#/paths/~1x/get/parameters/0/schema' }],
    [{ type: 'array', items: { $ref: '#/paths/~1x/get/parameters/0/schema' } }],
  ])('leaves a parameter schema that refers outside components.schemas as it was: %o', (schema) => {
    calls.length = 0
    const parameter = { name: 'id', in: 'path', schema }
    const map = makeSchemaReplacements({ parameters: [parameter] }, adapter)
    expect(map.has(parameter)).toBe(false)
    expect(calls.every(([, paramIn]) => paramIn === undefined)).toBe(true)
  })

  it('leaves a parameter inside an example or a link as data', () => {
    calls.length = 0
    const data = { parameters: [{ name: 'id', in: 'path', schema: { type: 'string' } }] }
    const map = makeSchemaReplacements({ example: data, links: { next: data } }, adapter)
    expect(map.size).toBe(0)
  })

  it('reads a slot under a header or callback named like a data keyword', () => {
    calls.length = 0
    const parameter = { name: 'id', in: 'query', schema: { type: 'integer' } }
    const content = { 'application/json': { schema: { type: 'object' } } }
    const header = { content }
    const reads = { ...adapter, readsContentType: true }
    const map = makeSchemaReplacements(
      {
        headers: { example: header },
        callbacks: { links: { '{$url}': { get: { parameters: [parameter] } } } },
      },
      reads,
    )
    expect(map.has(header)).toBe(true)
    expect(map.has(parameter)).toBe(true)
    // A Callback Object's own keys are expressions.
    const named = makeSchemaReplacements({ example: { get: { parameters: [parameter] } } }, reads, {
      isNamed: true,
    })
    expect(named.has(parameter)).toBe(true)
  })

  it('leaves a content header or parameter as data for an adapter that does not read it', () => {
    calls.length = 0
    const header = { type: 'object', properties: { a: { $ref: '#/components/schemas/A' } } }
    const param = { type: 'object' }
    const map = makeSchemaReplacements(
      {
        headers: { X: { content: { 'application/json': { schema: header } } } },
        parameters: [
          { name: 'q', in: 'query', content: { 'application/json': { schema: param } } },
        ],
      },
      adapter,
    )
    expect(calls).toStrictEqual([])
    expect(map.get(header)).toBe('{type:"object",properties:{a:{$ref:"#/components/schemas/A"}}}')
    expect(map.get(param)).toBe('{type:"object"}')
  })

  it('still reads a body schema under content', () => {
    calls.length = 0
    const body = { type: 'object' }
    const map = makeSchemaReplacements(
      { content: { 'application/json': { schema: body } } },
      adapter,
    )
    expect(map.get(body)).toBe('EXPR')
  })
})

describe('makeSchemaReplacements direction (#823)', () => {
  const schemas = {
    Pet: {
      type: 'object',
      required: ['id', 'draft'],
      properties: {
        id: { type: 'integer', readOnly: true },
        draft: { type: 'string', writeOnly: true },
      },
    },
  } as const
  const adapter = {
    renderImport: () => '',
    toExpression: () => 'EXPR',
    renderTypeInfer: () => '',
  }

  it.each([
    ['request-content', 'PetRequestSchema'],
    ['parameter', 'PetRequestSchema'],
    ['response-content', 'PetResponseSchema'],
    ['header', 'PetSchema'],
    ['media-type', 'PetSchema'],
    [undefined, 'PetSchema'],
  ] as const)('a slot given as %s names %s', (slot, expected) => {
    const schema = { $ref: '#/components/schemas/Pet' }
    const map = makeSchemaReplacements({ schema }, adapter, { schemas, ...(slot && { slot }) })
    expect(map.get(schema)).toBe(expected)
  })
})

// Definitions hold schemas for a `$ref` to name and say nothing of the value. Each was declared
// beside the schema, so a slot was given statements where an expression belongs.
describe('makeSchemaReplacements for a schema that carries definitions', () => {
  const held = {
    type: 'string',
    $defs: { Other: { type: 'integer' } },
    definitions: { Old: { type: 'boolean' } },
  }

  it.each([
    ['zod', 'z.string()'],
    ['valibot', 'v.string()'],
    ['arktype', 'type("string")'],
    ['effect', 'Schema.String'],
    ['typebox', 'Type.String()'],
  ] as const)('%s writes the schema alone', (lib, expected) => {
    expect(makeSchemaReplacements({ schema: held }, makeAdapter(lib)).get(held)).toBe(expected)
  })

  it('reads the text of a parameter whose definition refers to no component', () => {
    const $defs = { Self: { $ref: '#/paths/~1a/get/parameters/0/schema' } }
    const parameter = { name: 'n', in: 'query', schema: { type: 'boolean', $defs } }
    const map = makeSchemaReplacements({ parameters: [parameter] }, makeAdapter('zod'))
    expect(map.get(parameter)).toBe('{name:"n",in:"query",schema:z.stringbool()}')
  })

  it('writes the schema of a parameter alone', () => {
    const bySchema = { name: 'a', in: 'query', schema: held }
    const byContent = { name: 'b', in: 'query', content: { 'text/plain': { schema: held } } }
    const map = makeSchemaReplacements({ parameters: [bySchema, byContent] }, makeAdapter('zod'))
    expect([map.get(bySchema), map.get(byContent)]).toStrictEqual([
      '{name:"a",in:"query",schema:z.string()}',
      '{name:"b",in:"query",content:{"text/plain":{schema:z.string()}}}',
    ])
  })
})
