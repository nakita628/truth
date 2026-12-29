import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import type { Components } from '../../openapi/index.js'
import { makeParametersDeclarations } from './parameters.js'
import { makePathItemsCode, makePathItemsDeclarations } from './path-items.js'

const zod = makeAdapter('zod')

describe('makePathItemsCode', () => {
  it('emits a path item object', () => {
    const components = {
      pathItems: { Item: { get: { responses: { '200': { description: 'OK' } } } } },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const ItemPathItem={get:{responses:{"200":{description:"OK"}}}}',
    )
  })

  it('resolves a $ref schema inside an operation', () => {
    const components = {
      pathItems: {
        Item: {
          post: {
            requestBody: {
              content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } },
            },
          },
        },
      },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const ItemPathItem={post:{requestBody:{content:{"application/json":{schema:UserSchema}}}}}',
    )
  })

  it('inlines a non-$ref schema inside an operation as zod', () => {
    const components = {
      pathItems: {
        Item: {
          post: {
            requestBody: {
              content: { 'application/json': { schema: { type: 'string' } } },
            },
          },
        },
      },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const ItemPathItem={post:{requestBody:{content:{"application/json":{schema:z.string()}}}}}',
    )
  })

  it('appends as const when readonly', () => {
    const components = {
      pathItems: { P: { summary: 's' } },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, true)).toBe(
      'export const PPathItem={summary:"s"} as const',
    )
  })

  it('joins multiple path items with a semicolon', () => {
    const components = {
      pathItems: { A: { summary: 'a' }, B: { summary: 'b' } },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const APathItem={summary:"a"};export const BPathItem={summary:"b"}',
    )
  })

  it('returns an empty string when pathItems is missing', () => {
    expect(makePathItemsCode({}, zod, false)).toBe('')
  })

  it('returns an empty string when pathItems is empty', () => {
    expect(makePathItemsCode({ pathItems: {} }, zod, false)).toBe('')
  })
})

describe('makePathItemsDeclarations', () => {
  it('returns entries without an import line', () => {
    expect(
      makePathItemsDeclarations({ pathItems: { Item: { get: {} }, Other: { get: {} } } }, zod).map(
        (d) => d.varName,
      ),
    ).toStrictEqual(['ItemPathItem', 'OtherPathItem'])
    expect(makePathItemsDeclarations({}, zod)).toStrictEqual([])
  })
})

// An inline discriminator over members that hold their own values (#109).
const filterSchemas = {
  ComparisonFilter: {
    type: 'object',
    properties: { type: { type: 'string', enum: ['eq', 'ne'] }, key: { type: 'string' } },
    required: ['type', 'key'],
  },
  CompoundFilter: {
    type: 'object',
    properties: { type: { type: 'string', enum: ['and', 'or'] } },
    required: ['type'],
  },
}
const filter = {
  oneOf: [
    { $ref: '#/components/schemas/ComparisonFilter' },
    { $ref: '#/components/schemas/CompoundFilter' },
  ],
  discriminator: { propertyName: 'type' },
}
describe("an inline discriminator takes its members' own values (#109)", () => {
  it('pins them from components.schemas', () => {
    const components = {
      schemas: filterSchemas,
      pathItems: {
        P: {
          post: {
            requestBody: { content: { 'application/json': { schema: filter } } },
            responses: { '200': { description: 'OK' } },
          },
        },
      },
    } as unknown as Components
    const code = makePathItemsCode(components, zod, false)
    expect(code).toBe(
      'export const PPathItem={post:{requestBody:{content:{"application/json":{schema:z.xor([z.intersection(ComparisonFilterSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(CompoundFilterSchema,z.object({type:z.enum(["and","or"])}))])}}},responses:{"200":{description:"OK"}}}}',
    )
  })
})

describe('headers and parameters given by content in a path item (#246)', () => {
  const content = {
    'application/json': { schema: { type: 'object', properties: { a: { type: 'integer' } } } },
  }

  it('reads a JSON parameter and a JSON response header as the component ones are read', () => {
    const components = {
      pathItems: {
        Item: {
          parameters: [{ name: 'filter', in: 'query', content }],
          get: {
            responses: { '200': { description: 'OK', headers: { 'X-Meta': { content } } } },
          },
        },
      },
    } as unknown as Components
    const code = makePathItemsCode(components, zod, false)
    expect(code.match(/JSON\.parse/gu)).toStrictEqual(['JSON.parse', 'JSON.parse'])
    expect(code).toBe(
      'export const ItemPathItem={parameters:[{name:"filter",in:"query",content:{"application/json":{schema:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!==\'string\')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:\'custom\',message:\'Invalid JSON\',input:val});return z.NEVER}},s))(z.object({a:z.int().exactOptional()}))}}}],get:{responses:{"200":{description:"OK",headers:{"X-Meta":{content:{"application/json":{schema:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!==\'string\')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:\'custom\',message:\'Invalid JSON\',input:val});return z.NEVER}},s))(z.object({a:z.int().exactOptional()}))}}}}}}}}',
    )
  })

  it('keeps the schema slot of a parameter given by content for an adapter that cannot parse it', () => {
    const components = {
      pathItems: { Item: { parameters: [{ name: 'filter', in: 'query', content }] } },
    } as unknown as Components
    expect(makePathItemsCode(components, makeAdapter('typebox'), false)).toBe(
      'export const ItemPathItem={parameters:[{name:"filter",in:"query",content:{"application/json":{schema:{type:"object",properties:{a:{type:"integer"}}}}}}]}',
    )
  })
})

describe('headers and parameters given by content in a path item (#300 review)', () => {
  it('reads a content entry that names components.mediaTypes, its other keys kept', () => {
    const components = {
      mediaTypes: {
        Meta: {
          schema: { type: 'object', properties: { a: { type: 'integer' } } },
          example: { a: 1 },
        },
      },
      pathItems: {
        Item: {
          get: {
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'X-Meta': {
                    content: { 'application/json': { $ref: '#/components/mediaTypes/Meta' } },
                  },
                },
              },
            },
          },
        },
      },
    } as unknown as Components
    const code = makePathItemsCode(components, zod, false)
    expect(code).toBe(
      'export const ItemPathItem={get:{responses:{"200":{description:"OK",headers:{"X-Meta":{content:{"application/json":{example:{a:1},schema:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!==\'string\')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:\'custom\',message:\'Invalid JSON\',input:val});return z.NEVER}},s))(z.object({a:z.int().exactOptional()}))}}}}}}}}',
    )
  })

  it('reads an empty value of a content parameter with allowEmptyValue as absent', () => {
    const components = {
      pathItems: {
        Item: {
          parameters: [
            {
              name: 'filter',
              in: 'query',
              allowEmptyValue: true,
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          ],
        },
      },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      "export const ItemPathItem={parameters:[{name:\"filter\",in:\"query\",allowEmptyValue:true,content:{\"application/json\":{schema:((s)=>z.preprocess((val:z.input<typeof s>)=>((val as unknown)===''?undefined:val),z.preprocess((val,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s)))(z.object({}))}}}]}",
    )
  })

  it('reads a schema shared with a body as JSON text only in the content slot', () => {
    const shared = { type: 'object', properties: { a: { type: 'integer' } } }
    const components = {
      pathItems: {
        Item: {
          post: {
            requestBody: { content: { 'application/json': { schema: shared } } },
            responses: {
              '200': {
                description: 'OK',
                headers: { 'X-Meta': { content: { 'application/json': { schema: shared } } } },
              },
            },
          },
        },
      },
    } as unknown as Components
    const code = makePathItemsCode(components, zod, false)
    expect(code.match(/JSON\.parse/gu)).toStrictEqual(['JSON.parse'])
    const body = code.slice(code.indexOf('requestBody'), code.indexOf('responses'))
    expect(body).toBe(
      'requestBody:{content:{"application/json":{schema:z.object({a:z.int().exactOptional()})}}},',
    )
  })
})

describe('headers and parameters given by content in a path item (#300 second review)', () => {
  const media = { schema: { type: 'object', properties: { a: { type: 'integer' } } } }

  it('reads a media entry shared with a response body as JSON text only in the header', () => {
    const components = {
      pathItems: {
        Item: {
          get: {
            responses: {
              '200': {
                description: 'OK',
                headers: { 'X-Meta': { content: { 'application/json': media } } },
                content: { 'application/json': media },
              },
            },
          },
        },
      },
    } as unknown as Components
    const code = makePathItemsCode(components, zod, false)
    expect(code.match(/JSON\.parse/gu)).toStrictEqual(['JSON.parse'])
  })

  it('replaces the schemas under the media entry, an encoding header among them', () => {
    const components = {
      pathItems: {
        Item: {
          get: {
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'X-Parts': {
                    content: {
                      'application/json': {
                        schema: { type: 'object' },
                        encoding: { a: { headers: { H: { schema: { type: 'integer' } } } } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    } as unknown as Components
    const code = makePathItemsCode(components, zod, false)
    expect(code).toBe(
      'export const ItemPathItem={get:{responses:{"200":{description:"OK",headers:{"X-Parts":{content:{"application/json":{encoding:{a:{headers:{H:{schema:z.int()}}}},schema:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!==\'string\')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:\'custom\',message:\'Invalid JSON\',input:val});return z.NEVER}},s))(z.object({}))}}}}}}}}',
    )
  })

  it("keeps a $ref content entry's own keys over the media type it names", () => {
    const components = {
      mediaTypes: { Meta: { schema: { type: 'object' }, description: 'target' } },
      pathItems: {
        Item: {
          parameters: [
            {
              name: 'm',
              in: 'query',
              content: {
                'application/json': { $ref: '#/components/mediaTypes/Meta', description: 'own' },
              },
            },
          ],
        },
      },
    } as unknown as Components
    const code = makePathItemsCode(components, zod, false)
    expect(code).toBe(
      'export const ItemPathItem={parameters:[{name:"m",in:"query",content:{"application/json":{description:"own",schema:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!==\'string\')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:\'custom\',message:\'Invalid JSON\',input:val});return z.NEVER}},s))(z.object({}))}}}]}',
    )
  })

  it("leaves a Link Object's parameters and an example's value as data", () => {
    const value = { name: 'x', content: { 'application/json': { schema: { type: 'object' } } } }
    const components = {
      pathItems: {
        Item: {
          get: {
            responses: {
              '200': {
                description: 'OK',
                links: { L: { operationId: 'op', parameters: { p: value } } },
                content: {
                  'application/json': { examples: { E: { value: { headers: { h: value } } } } },
                },
              },
            },
          },
        },
      },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const ItemPathItem={get:{responses:{"200":{description:"OK",links:{L:{operationId:"op",parameters:{p:{name:"x",content:{"application/json":{schema:{type:"object"}}}}}}},content:{"application/json":{examples:{E:{value:{headers:{h:{name:"x",content:{"application/json":{schema:{type:"object"}}}}}}}}}}}}}}',
    )
  })
})

describe('inline parameters in a path item (#301)', () => {
  const components = {
    schemas: { Count: { type: 'integer' } },
    pathItems: {
      P: {
        get: {
          parameters: [
            {
              name: 'ids',
              in: 'query',
              style: 'form',
              explode: false,
              schema: { type: 'array', items: { type: 'integer' } },
            },
            {
              name: 'filter',
              in: 'query',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { count: { $ref: '#/components/schemas/Count' } },
                  },
                },
              },
            },
          ],
        },
      },
    },
  } as unknown as Components

  it('reads the text of a parameter given by schema, as components.parameters does', () => {
    const [declared] = makeParametersDeclarations(
      {
        ...components,
        parameters: { Ids: components.pathItems?.P?.get?.parameters?.[0] },
      } as Components,
      zod,
    )
    const expression = declared?.code.replace('export const IdsParamsSchema=', '')
    expect(expression).toBe(
      "z.preprocess((val)=>{if(typeof val!=='string')return val;const text=val;return (text===''?[]:text.split(\",\"))},z.preprocess((val)=>(val===undefined||globalThis.Array.isArray(val)?val:[val]),z.array(z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int()))))",
    )
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const PPathItem={get:{parameters:[{name:"ids",in:"query",style:"form",explode:false,schema:z.preprocess((val)=>{if(typeof val!==\'string\')return val;const text=val;return (text===\'\'?[]:text.split(","))},z.preprocess((val)=>(val===undefined||globalThis.Array.isArray(val)?val:[val]),z.array(z.preprocess((val)=>typeof val===\'string\'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int()))))},{name:"filter",in:"query",content:{"application/json":{schema:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!==\'string\')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:\'custom\',message:\'Invalid JSON\',input:val});return z.NEVER}},s))(z.object({count:CountSchema.exactOptional()}))}}}]}}',
    )
  })

  it('leaves a content parameter TypeBox does not read as data, references included', () => {
    expect(makePathItemsCode(components, makeAdapter('typebox'), false)).toBe(
      'export const PPathItem={get:{parameters:[{name:"ids",in:"query",style:"form",explode:false,schema:Type.Array(Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)))},{name:"filter",in:"query",content:{"application/json":{schema:{type:"object",properties:{count:{$ref:"#/components/schemas/Count"}}}}}}]}}',
    )
  })
})

describe('two keys that read as one identifier (#582)', () => {
  it('declares each under a name of its own', () => {
    const components = {
      pathItems: { user: { summary: 'a' }, User: { summary: 'b' } },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const UserPathItem={summary:"a"};export const User2PathItem={summary:"b"}',
    )
  })
})

describe('a parameter whose schema is a boolean in a path item (#824)', () => {
  it('writes what the schema means, and leaves every other boolean as it is', () => {
    const components: Components = {
      pathItems: {
        Item: {
          parameters: [
            { name: 'any', in: 'query', required: true, schema: true },
            { name: 'none', in: 'query', deprecated: true, explode: false, schema: false },
          ],
        },
      },
    }
    expect(makePathItemsCode(components, zod, false)).toBe(
      'export const ItemPathItem={parameters:[{name:"any",in:"query",required:true,schema:z.any()},{name:"none",in:"query",deprecated:true,explode:false,schema:z.never()}]}',
    )
  })
})

/** The code of a `content` whose JSON schema is `schema`, and of one read from its text. */
const content = (schema: string) => `content:{"application/json":{schema:${schema}}}`
const textContent = (schema: string) =>
  content(
    `((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(${schema})`,
  )

// A request does without a required `readOnly` property, and a response without a `writeOnly`
// one (OpenAPI 3.0.3, Schema Object).
describe('a component a request and a response read apart, in a path item (#823)', () => {
  it('names its form for the direction of each slot, though they share one object', () => {
    // One object in every place, as a YAML alias gives it.
    const shared = {
      content: { 'application/json': { schema: { $ref: '#/components/schemas/Pet' } } },
    }
    const components = {
      schemas: {
        Pet: {
          type: 'object',
          required: ['id', 'draft'],
          properties: {
            id: { type: 'integer', readOnly: true },
            draft: { type: 'string', writeOnly: true },
          },
        },
      },
      pathItems: {
        Pets: {
          post: {
            parameters: [{ name: 'like', in: 'query', ...shared }],
            requestBody: { ...shared },
            responses: {
              '200': { description: 'OK', headers: { requestBody: shared }, ...shared },
            },
            // A callback has requests and responses of its own.
            callbacks: {
              responses: {
                '{$url}': {
                  post: {
                    requestBody: { ...shared },
                    responses: { '200': { description: 'Read', ...shared } },
                  },
                },
              },
            },
          },
        },
      },
    } as unknown as Components
    expect(makePathItemsCode(components, zod, false)).toBe(
      `export const PetsPathItem={post:{parameters:[{name:"like",in:"query",${textContent('PetRequestSchema')}}],requestBody:{${content('PetRequestSchema')}},responses:{"200":{description:"OK",headers:{requestBody:{${textContent('PetResponseSchema')}}},${content('PetResponseSchema')}}},callbacks:{responses:{"{$url}":{post:{requestBody:{${content('PetRequestSchema')}},responses:{"200":{description:"Read",${content('PetResponseSchema')}}}}}}}}}`,
    )
  })
})
