import { describe, expect, it } from 'vite-plus/test'

import { analyzeSchemas, collectSchemaRefs, makeCyclicType } from './graph.js'

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` })

describe('collectSchemaRefs', () => {
  it('finds component schema refs at any depth, decoding names', () => {
    expect(
      collectSchemaRefs({
        properties: { a: ref('A'), list: { type: 'array', items: ref('B') } },
        oneOf: [ref('%E6%97%A5')],
        other: { $ref: '#/components/responses/R' },
      }),
    ).toStrictEqual(['A', 'B', '日'])
  })
})

describe('collectSchemaRefs data', () => {
  // #214: a `$ref` written in an extension, an example or a default is data, not a subschema.
  it('follows subschemas only', () => {
    expect(
      collectSchemaRefs({
        type: 'object',
        properties: {
          hash: { type: 'integer', 'x-mapped-definition': ref('Extension') },
          owner: ref('Owner'),
        },
        example: { owner: ref('Example') },
        default: ref('Default'),
        additionalProperties: ref('Extra'),
      }),
    ).toStrictEqual(['Owner', 'Extra'])
  })

  it('reads nothing from a value that is not a schema', () => {
    expect(collectSchemaRefs([ref('A')])).toStrictEqual([])
    expect(collectSchemaRefs('#/components/schemas/A')).toStrictEqual([])
  })
})

describe('analyzeSchemas', () => {
  it('orders dependencies first and groups every cycle', () => {
    const { order, cycles } = analyzeSchemas({
      User: { properties: { posts: { items: ref('Post') }, tag: ref('Tag') } },
      Post: { properties: { author: ref('User') } },
      Tag: {},
      Tree: { properties: { children: { items: ref('Tree') } } },
      Leaf: { properties: { tree: ref('Tree') } },
    } as never)
    expect(order).toStrictEqual(['Tag', 'User', 'Post', 'Tree', 'Leaf'])
    expect([...cycles]).toStrictEqual([
      ['User', ['User', 'Post']],
      ['Post', ['User', 'Post']],
      ['Tree', ['Tree']],
    ])
  })

  // `constructor` and `toString` are members every object inherits: no schema of the document.
  it.each(['constructor', 'toString', '__proto__', 'Missing'])(
    'declares no schema for a reference to %s, which the schemas do not hold',
    (name) => {
      const { order, cycles } = analyzeSchemas({ A: { properties: { x: ref(name) } } } as never)
      expect(order).toStrictEqual(['A'])
      expect([...cycles]).toStrictEqual([])
    },
  )
})

const infer = (name: string) => `z.infer<typeof ${name}Schema>`

describe('makeCyclicType', () => {
  it('refers to itself by the type name and to other schemas through infer', () => {
    expect(
      makeCyclicType(
        'Node',
        'NodeType',
        {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'integer' },
            kind: { enum: ['a', 'b'] },
            parent: { oneOf: [ref('Node'), { type: 'null' }] },
            children: { type: 'array', items: ref('Node') },
            owner: ref('User'),
            meta: { type: 'object', additionalProperties: { type: 'string' } },
            label: { type: ['string', 'null'] },
          },
        } as never,
        infer,
        false,
      ),
    ).toBe(
      'type NodeType={"id":number;"kind"?:"a"|"b";"parent"?:(NodeType|null);"children"?:(NodeType)[];"owner"?:z.infer<typeof UserSchema>;"meta"?:{[key:string]:string};"label"?:(string|null)}',
    )
  })

  it.each([
    ['int64', 'bigint'],
    ['uint64', 'bigint'],
    ['bigint', 'bigint'],
    ['int32', 'number'],
    [undefined, 'number'],
  ])(
    'reads an integer of format %s as %s, and a number of that format as number',
    (format, expected) => {
      expect(
        makeCyclicType(
          'Node',
          'NodeType',
          {
            type: 'object',
            properties: {
              size: { type: 'integer', ...(format !== undefined && { format }) },
              ratio: { type: 'number', ...(format !== undefined && { format }) },
              sizes: { type: 'array', items: { type: ['integer', 'null'], format } },
              child: ref('Node'),
            },
          } as never,
          infer,
          false,
        ),
      ).toBe(
        `type NodeType={"size"?:${expected};"ratio"?:number;"sizes"?:((${expected}|null))[];"child"?:NodeType}`,
      )
    },
  )

  it('spells a 64-bit integer on the input side as what a bigint is read from', () => {
    const node = {
      type: 'object',
      properties: { size: { type: 'integer', format: 'int64' }, child: ref('Node') },
    } as never
    expect(makeCyclicType('Node', 'NodeInput', node, infer, false, { defaultSide: 'input' })).toBe(
      'type NodeInput={"size"?:(bigint|number|string);"child"?:NodeInput}',
    )
    expect(makeCyclicType('Node', 'NodeType', node, infer, false, { defaultSide: 'output' })).toBe(
      'type NodeType={"size"?:bigint;"child"?:NodeType}',
    )
  })

  // A `not` or `unevaluatedProperties` beside a combinator is checked on the value that was sent,
  // ahead of the combinator, so the input there is any value (#723).
  it.each<[string, object]>([
    ['a not', { not: { type: 'object', required: ['bark'] } }],
    ['unevaluatedProperties', { unevaluatedProperties: false }],
  ])('takes any value on the input side of a combinator with %s beside it', (_, beside) => {
    const node = {
      type: 'object',
      properties: {
        child: { anyOf: [ref('Node'), { type: 'null' }], ...beside },
        peer: { anyOf: [ref('Node'), { type: 'null' }] },
      },
    } as never
    expect(makeCyclicType('Node', 'NodeInput', node, infer, false, { defaultSide: 'input' })).toBe(
      'type NodeInput={"child"?:unknown;"peer"?:(NodeInput|null)}',
    )
    expect(makeCyclicType('Node', 'NodeType', node, infer, false, { defaultSide: 'output' })).toBe(
      'type NodeType={"child"?:(NodeType|null);"peer"?:(NodeType|null)}',
    )
  })

  it('marks properties and arrays readonly', () => {
    expect(
      makeCyclicType(
        'Node',
        'NodeType',
        {
          type: 'object',
          properties: { children: { type: 'array', items: ref('Node') } },
        } as never,
        infer,
        true,
      ),
    ).toBe('type NodeType={readonly "children"?:readonly (NodeType)[]}')
  })

  it('keeps named fields precise without applying the rest value type to them', () => {
    expect(
      makeCyclicType(
        'Node',
        'NodeType',
        {
          type: 'object',
          required: ['empty'],
          properties: { empty: { type: 'boolean' }, parent: { $ref: '#/components/schemas/Node' } },
          additionalProperties: { type: 'array', items: { type: 'string' } },
        },
        infer,
        true,
        { optionalUndefined: true },
      ),
    ).toBe(
      'type NodeType={readonly "empty":boolean;readonly "parent"?:NodeType|undefined;readonly [key:string]:unknown}',
    )
  })

  it('adds | undefined on optional fields when the library infers that', () => {
    expect(
      makeCyclicType(
        'Node',
        'NodeType',
        {
          type: 'object',
          properties: { children: { type: 'array', items: ref('Node') } },
        } as never,
        infer,
        false,
        { optionalUndefined: true },
      ),
    ).toBe('type NodeType={"children"?:(NodeType)[]|undefined}')
  })

  it('marks arrays readonly and leaves optionals exact for Effect', () => {
    expect(
      makeCyclicType(
        'Node',
        'NodeType',
        {
          type: 'object',
          properties: { children: { type: 'array', items: ref('Node') } },
        } as never,
        infer,
        false,
        { readonlyArrays: true },
      ),
    ).toBe('type NodeType={"children"?:readonly (NodeType)[]}')
  })
})
