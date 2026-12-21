import { describe, expect, it } from 'vite-plus/test'

import { valibotWrap, wireDocument } from './valibot-wrap.js'

describe('wireDocument (#77)', () => {
  it('drops extensions and OpenAPI-only keywords and writes nullable as a null type', () => {
    expect(
      wireDocument({
        type: 'integer',
        nullable: true,
        format: 'int64',
        example: 1,
        default: 2,
        'x-error-message': 'bad',
      }),
    ).toStrictEqual({ type: ['integer', 'null'], format: 'int64', examples: [1] })
  })

  it('keeps property names that look like keywords and cleans nested schemas', () => {
    expect(
      wireDocument({
        type: 'object',
        properties: { default: { type: 'string', 'x-brand': 'B' } },
        items: { type: 'boolean', nullable: true },
      }),
    ).toStrictEqual({
      type: 'object',
      properties: { default: { type: 'string' } },
      items: { type: ['boolean', 'null'] },
    })
  })

  it('keeps a nested default and leaves a defaulted property out of required', () => {
    expect(
      wireDocument({
        type: 'object',
        default: {},
        required: ['page', 'size'],
        properties: { page: { type: 'integer', default: 1 }, size: { type: 'integer' } },
      }),
    ).toStrictEqual({
      type: 'object',
      required: ['size'],
      properties: { page: { type: 'integer', default: 1 }, size: { type: 'integer' } },
    })
  })

  it('writes boolean exclusive bounds as numbers and adds null to a nullable enum', () => {
    expect(
      wireDocument({
        type: 'integer',
        minimum: 1,
        exclusiveMinimum: true,
        maximum: 9,
        exclusiveMaximum: false,
        nullable: true,
        enum: [2, 3],
      }),
    ).toStrictEqual({
      type: ['integer', 'null'],
      exclusiveMinimum: 1,
      maximum: 9,
      enum: [2, 3, null],
    })
  })

  it('adds null beside a nullable combinator or const', () => {
    expect(wireDocument({ oneOf: [{ type: 'integer' }], nullable: true })).toStrictEqual({
      anyOf: [{ oneOf: [{ type: 'integer' }] }, { type: 'null' }],
    })
    expect(wireDocument({ const: 1, nullable: true })).toStrictEqual({ enum: [1, null] })
  })

  it('adds null beside a nullable typed combinator and keeps the root default on request', () => {
    expect(
      wireDocument({ type: 'object', nullable: true, oneOf: [{ type: 'object' }] }),
    ).toStrictEqual({
      anyOf: [{ type: ['object', 'null'], oneOf: [{ type: 'object' }] }, { type: 'null' }],
    })
    expect(wireDocument({ type: 'integer', default: 1 }, { keepRootDefault: true })).toStrictEqual({
      type: 'integer',
      default: 1,
    })
  })

  it('is undefined when a $ref sits under additionalItems or dependencies', () => {
    expect(wireDocument({ additionalItems: { $ref: '#/$defs/A' } })).toBeUndefined()
    expect(wireDocument({ dependencies: { a: { $ref: '#/$defs/A' } } })).toBeUndefined()
  })

  it('is undefined when a $ref sits inside', () => {
    expect(
      wireDocument({ type: 'array', items: { $ref: '#/components/schemas/A' } }),
    ).toBeUndefined()
  })

  it('treats a default in an allOf member of its own as the default of the node (#412)', () => {
    // The root's is left to `v.optional`, unless the root default is kept.
    expect(wireDocument({ allOf: [{ type: 'integer' }, { default: 1 }] })).toStrictEqual({
      allOf: [{ type: 'integer' }],
    })
    expect(
      wireDocument({ allOf: [{ type: 'integer' }, { default: 1 }] }, { keepRootDefault: true }),
    ).toStrictEqual({ allOf: [{ type: 'integer' }, { default: 1 }] })
    // A property's is kept, and the property may be left out, as with a default beside it.
    expect(
      wireDocument({
        type: 'object',
        required: ['page', 'size'],
        properties: {
          page: { allOf: [{ type: 'integer' }, { default: 1 }] },
          size: { type: 'integer' },
        },
      }),
    ).toStrictEqual({
      type: 'object',
      required: ['size'],
      properties: {
        page: { allOf: [{ type: 'integer' }, { default: 1 }] },
        size: { type: 'integer' },
      },
    })
  })

  it('keeps a property required when the default it carries is dropped (#412)', () => {
    // The object emitter drops a default the property can't take, so the key stays required.
    expect(
      wireDocument({
        type: 'object',
        required: ['a', 'b'],
        properties: {
          a: { allOf: [{ type: 'integer' }, { default: 'abc' }] },
          b: { type: 'integer', default: 'abc' },
        },
      }),
    ).toStrictEqual({
      type: 'object',
      required: ['a', 'b'],
      properties: {
        a: { allOf: [{ type: 'integer' }, { default: 'abc' }] },
        b: { type: 'integer', default: 'abc' },
      },
    })
  })
})

describe('valibotWrap wireDocument', () => {
  it('puts the document ahead of the transform, inside v.optional', () => {
    expect(
      valibotWrap(
        'v.pipe(v.string(),v.transform((input)=>input==="true"))',
        { type: 'boolean', default: true },
        { stringWire: true, wireDocument: true },
      ),
    ).toBe(
      'v.pipe(v.optional(v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.transform((input)=>input==="true"))),"true"),v.metadata({default:true}))',
    )
  })
})

describe('valibot wire documents in the generator (#77)', () => {
  it('documents a bigint-format wire integer and keeps a leading string for a union', async () => {
    const { valibot } = await import('../generator/valibot/schema/valibot.js')
    expect(valibot({ type: 'integer', format: 'bigint' }, 'S', false, { paramIn: 'query' })).toBe(
      'v.pipe(v.string(),v.metadata({type:"integer",format:"bigint"}),v.pipe(v.string(),v.regex(/^-?\\d+$/),v.transform((input)=>globalThis.BigInt(input)),v.bigint()))',
    )
    expect(valibot({ type: 'boolean' }, 'S', false, { paramIn: 'query' })).toBe(
      'v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input))))',
    )
  })

  it('documents a wire list default as the list it is read into', async () => {
    const { valibot } = await import('../generator/valibot/schema/valibot.js')
    expect(
      valibot({ type: 'array', items: { type: 'integer' }, default: [1] }, 'S', false, {
        paramIn: 'query',
      }),
    ).toBe(
      'v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({type:"array",items:{type:"integer"}}),v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input])),v.array(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()))),["1"]),v.metadata({default:[1]}))',
    )
  })

  it('writes the document once ahead of the parameter readers', async () => {
    const { valibot } = await import('../generator/valibot/schema/valibot.js')
    const code = valibot({ type: 'boolean' }, 'S', false, {
      paramIn: 'query',
      allowEmptyValue: true,
    })
    expect(code.split('v.metadata(').length - 1).toBe(1)
  })
})
