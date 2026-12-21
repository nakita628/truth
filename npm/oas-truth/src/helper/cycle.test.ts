import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../adapter/index.js'
import { makeHeadersCode } from '../generator/components/headers.js'
import { makeParametersCode } from '../generator/components/parameters.js'
import { makePathItemsCode } from '../generator/components/path-items.js'
import { makeResponsesCode } from '../generator/components/responses.js'
import { makeSchemasCode } from '../generator/components/schemas.js'
import type { Schema } from '../openapi/index.js'
import { acyclicSchema, acyclicSchemas } from './cycle.js'

type ObjectSchema = { type: 'object'; properties: { [name: string]: Schema } }

/** A schema that holds itself under `next`, as a dereferenced document holds a recursion. */
function node() {
  const schema: ObjectSchema = { type: 'object', properties: { name: { type: 'string' } } }
  schema.properties.next = schema
  return schema
}

/** Two schemas that hold each other, one of them through an array. */
function categoryAndItem() {
  const Category: ObjectSchema = { type: 'object', properties: {} }
  const Item: ObjectSchema = { type: 'object', properties: { category: Category } }
  Category.properties.parent = Category
  Category.properties.items = { type: 'array', items: Item }
  return { Category, Item }
}

/** `count` schemas that each hold every one of them. */
function clique(count: number) {
  const schemas = Array.from({ length: count }, (): ObjectSchema => ({
    type: 'object',
    properties: {},
  }))
  for (const schema of schemas) {
    for (const [index, other] of schemas.entries()) schema.properties[`p${index}`] = other
  }
  return schemas
}

const NODE_REF = { $ref: '#/components/schemas/Node' } as const

describe('acyclicSchemas (#244)', () => {
  it('gives schemas that hold no recursion back themselves, a value two places share included', () => {
    const shared: Schema = { type: 'string', minLength: 1 }
    const schemas = {
      A: { type: 'object', properties: { x: shared, y: shared } },
      B: { type: 'array', items: shared },
    } satisfies { readonly [k: string]: Schema }
    expect(acyclicSchemas(schemas)).toBe(schemas)
  })

  it.each<[string, () => { readonly [k: string]: Schema }, { readonly [k: string]: unknown }]>([
    [
      'a schema that holds itself is the reference to itself',
      () => ({ Node: node() }),
      { Node: { type: 'object', properties: { name: { type: 'string' }, next: NODE_REF } } },
    ],
    [
      'schemas that hold each other are references to each other',
      categoryAndItem,
      {
        Category: {
          type: 'object',
          properties: {
            parent: { $ref: '#/components/schemas/Category' },
            items: { type: 'array', items: { $ref: '#/components/schemas/Item' } },
          },
        },
        Item: {
          type: 'object',
          properties: { category: { $ref: '#/components/schemas/Category' } },
        },
      },
    ],
    [
      'a recursive schema another one holds is a reference there too',
      () => {
        const Node = node()
        return { List: { type: 'array', items: Node }, Node }
      },
      {
        List: { type: 'array', items: NODE_REF },
        Node: { type: 'object', properties: { name: { type: 'string' }, next: NODE_REF } },
      },
    ],
    [
      'the first key that holds a schema names it',
      () => {
        const schema = node()
        return { First: schema, Second: schema }
      },
      {
        First: {
          type: 'object',
          properties: { name: { type: 'string' }, next: { $ref: '#/components/schemas/First' } },
        },
        Second: {
          type: 'object',
          properties: { name: { type: 'string' }, next: { $ref: '#/components/schemas/First' } },
        },
      },
    ],
    [
      'a key is escaped as a reference is read: percent-decoded, and split at a slash',
      () => ({ 'a/b 50%': node() }),
      {
        'a/b 50%': {
          type: 'object',
          properties: {
            name: { type: 'string' },
            next: { $ref: '#/components/schemas/a%2Fb 50%25' },
          },
        },
      },
    ],
    [
      'a recursion nothing names is written once and left open where it is reached again',
      () => ({ S: { type: 'object', properties: { inner: node() } } }),
      {
        S: {
          type: 'object',
          properties: {
            inner: { type: 'object', properties: { name: { type: 'string' }, next: {} } },
          },
        },
      },
    ],
    [
      'a recursion through an annotation is written out too, which oas-truth would follow',
      () => {
        const schema: { type: 'object'; [extension: `x-${string}`]: unknown } = { type: 'object' }
        schema['x-parent'] = schema
        return { S: schema }
      },
      { S: { type: 'object', 'x-parent': { $ref: '#/components/schemas/S' } } },
    ],
    [
      'a recursion in a default is cut where the value is reached again',
      () => {
        const value: { [k: string]: unknown } = { a: 1 }
        value.self = value
        return { S: { type: 'object', default: value } }
      },
      { S: { type: 'object', default: { a: 1, self: {} } } },
    ],
  ])('%s', (_, schemas, expected) => {
    expect(acyclicSchemas(schemas())).toStrictEqual(expected)
  })

  it('is built once for a schemas object', () => {
    const schemas = { Node: node() }
    expect(acyclicSchemas(schemas)).toBe(acyclicSchemas(schemas))
  })

  it('writes each of the schemas that all hold each other once', () => {
    const schemas = Object.fromEntries(clique(40).map((schema, index) => [`S${index}`, schema]))
    const written = JSON.stringify(acyclicSchemas(schemas))
    expect(written.split('"type":"object"').length - 1).toBe(40)
    expect(written.split('"$ref"').length - 1).toBe(40 * 40)
  })
})

describe('acyclicSchema (#244)', () => {
  it('gives a schema that holds no recursion back itself', () => {
    const shared: Schema = { type: 'string' }
    const schema: Schema = { type: 'object', properties: { x: shared, y: shared } }
    expect(acyclicSchema(schema, undefined)).toBe(schema)
    expect(acyclicSchema(schema, { Node: node() })).toBe(schema)
  })

  it('is the reference to a recursive schema the document names, which it is', () => {
    const Node = node()
    expect(acyclicSchema(Node, { Node })).toStrictEqual(NODE_REF)
  })

  it('holds the reference to a recursive schema the document names', () => {
    const Node = node()
    expect(acyclicSchema({ type: 'array', items: Node }, { Node })).toStrictEqual({
      type: 'array',
      items: NODE_REF,
    })
  })

  it.each<[string, { readonly [k: string]: Schema } | undefined]>([
    ['no schemas', undefined],
    ['schemas that do not hold it', { Other: { type: 'string' } }],
  ])('leaves a recursion open that nothing names: %s', (_, schemas) => {
    expect(acyclicSchema(node(), schemas)).toStrictEqual({
      type: 'object',
      properties: { name: { type: 'string' }, next: {} },
    })
  })

  it('writes each of the schemas that all hold each other once', () => {
    const [first] = clique(3)
    const open = { p0: {}, p1: {}, p2: {} }
    expect(acyclicSchema(first ?? {}, undefined)).toStrictEqual({
      type: 'object',
      properties: {
        p0: {},
        p1: {
          type: 'object',
          properties: { p0: {}, p1: {}, p2: { type: 'object', properties: open } },
        },
        p2: {},
      },
    })
    const [large] = clique(40)
    const written = JSON.stringify(acyclicSchema(large ?? {}, undefined))
    expect(written.split('"type":"object"').length - 1).toBe(40)
  })
})

// A document that holds a recursion as an object is generated as the document that writes
// the same recursion as a `$ref`: no builder refuses it, and none recurses without end.
describe('a builder given a recursion as an object (#244)', () => {
  const bundled = {
    Node: { type: 'object', properties: { name: { type: 'string' }, next: NODE_REF } },
  } satisfies { readonly [k: string]: Schema }

  it.each(['zod', 'valibot', 'effect', 'typebox', 'arktype'] as const)(
    '%s: declares the schema as the reference form does',
    (lib) => {
      const adapter = makeAdapter(lib)
      expect(makeSchemasCode({ schemas: { Node: node() } }, adapter)).toBe(
        makeSchemasCode({ schemas: bundled }, adapter),
      )
      expect(makeSchemasCode({ schemas: categoryAndItem() }, adapter)).toBe(
        makeSchemasCode(
          {
            schemas: {
              Category: {
                type: 'object',
                properties: {
                  parent: { $ref: '#/components/schemas/Category' },
                  items: { type: 'array', items: { $ref: '#/components/schemas/Item' } },
                },
              },
              Item: {
                type: 'object',
                properties: { category: { $ref: '#/components/schemas/Category' } },
              },
            },
          },
          adapter,
        ),
      )
    },
  )

  const zod = makeAdapter('zod')

  it('declares a recursive schema with the lazy reference to itself', () => {
    expect(makeSchemasCode({ schemas: { Node: node() } }, zod)).toBe(
      `import * as z from 'zod'

type NodeType={"name"?:string;"next"?:NodeType}

export const NodeSchema:z.ZodType<NodeType>=z.object({name:z.string().exactOptional(),next:z.lazy(() => NodeSchema).exactOptional()})
`,
    )
  })

  it.each<[string, () => string, string]>([
    [
      'a header that is the recursive schema',
      () => {
        const Node = node()
        return makeHeadersCode({ headers: { X: { schema: Node } }, schemas: { Node } }, zod, false)
      },
      `import * as z from 'zod'\n\nexport const XHeaderSchema=NodeSchema\n`,
    ],
    [
      'a header that holds the recursive schema',
      () => {
        const Node = node()
        return makeHeadersCode(
          { headers: { X: { schema: { type: 'array', items: Node } } }, schemas: { Node } },
          zod,
          false,
        )
      },
      `import * as z from 'zod'\n\nexport const XHeaderSchema=z.array(NodeSchema)\n`,
    ],
    [
      'a header beside a recursive schema it does not hold',
      () =>
        makeHeadersCode(
          { headers: { X: { schema: { type: 'string' } } }, schemas: { Node: node() } },
          zod,
          false,
        ),
      `import * as z from 'zod'\n\nexport const XHeaderSchema=z.string()\n`,
    ],
    [
      'a header whose recursion nothing names',
      () => makeHeadersCode({ headers: { X: { schema: node() } } }, zod, false),
      `import * as z from 'zod'\n\nexport const XHeaderSchema=z.object({name:z.string().exactOptional(),next:z.any().exactOptional()})\n`,
    ],
    [
      'a parameter, read off the wire as the reference form is',
      () => {
        const Node = node()
        return makeParametersCode(
          { parameters: { P: { name: 'p', in: 'query', schema: Node } }, schemas: { Node } },
          zod,
          false,
        )
      },
      makeParametersCode(
        { parameters: { P: { name: 'p', in: 'query', schema: NODE_REF } }, schemas: bundled },
        zod,
        false,
      ),
    ],
    [
      'a response',
      () => {
        const Node = node()
        return makeResponsesCode(
          {
            responses: {
              Ok: { description: 'ok', content: { 'application/json': { schema: Node } } },
            },
            schemas: { Node },
          },
          zod,
          false,
        )
      },
      `export const OkResponse={description:"ok",content:{"application/json":{schema:NodeSchema}}}`,
    ],
    [
      'a path item, its parameter and its response',
      () => {
        const Node = node()
        return makePathItemsCode(
          {
            pathItems: {
              I: {
                get: {
                  parameters: [{ name: 'q', in: 'query', schema: Node }],
                  responses: {
                    200: {
                      description: 'ok',
                      content: { 'application/json': { schema: { type: 'array', items: Node } } },
                    },
                  },
                },
              },
            },
            schemas: { Node },
          },
          zod,
          false,
        )
      },
      `export const IPathItem={get:{parameters:[{name:"q",in:"query",schema:z.object({name:z.string().exactOptional(),next:NodeSchema.exactOptional()})}],responses:{"200":{description:"ok",content:{"application/json":{schema:z.array(NodeSchema)}}}}}}`,
    ],
  ])('%s', (_, build, expected) => {
    expect(build()).toBe(expected)
  })
})
