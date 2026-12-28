import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { hoistNestedRefs } from './hoist-refs.js'

describe('hoistNestedRefs', () => {
  // `100%` is no percent-encoding: the token is read as it is written, and nothing throws.
  it('follows a pointer whose encoding is malformed as it is written', () => {
    expect(
      hoistNestedRefs({
        type: 'object',
        properties: { '100%': { type: 'string' }, same: { $ref: '#/properties/100%' } },
      }),
    ).toStrictEqual({
      type: 'object',
      properties: { '100%': { type: 'string' }, same: { $ref: '#/$defs/100%25' } },
      $defs: { '100%': { type: 'string' } },
    })
  })

  it('writes the name of a hoisted definition as a pointer writes it', () => {
    expect(
      hoistNestedRefs({
        type: 'object',
        properties: {
          'pets/dog': { type: 'string' },
          'm~1n': { type: 'integer' },
          pet: { $ref: '#/properties/pets~1dog' },
          code: { $ref: '#/properties/m~01n' },
        },
      }),
    ).toStrictEqual({
      type: 'object',
      properties: {
        'pets/dog': { type: 'string' },
        'm~1n': { type: 'integer' },
        pet: { $ref: '#/$defs/pets~1dog' },
        code: { $ref: '#/$defs/m~01n' },
      },
      $defs: { 'pets/dog': { type: 'string' }, 'm~1n': { type: 'integer' } },
    })
  })

  it('hoists what a nested pointer reaches into a definition (#404)', () => {
    const schema: JSONSchema = {
      $defs: {
        Root: {
          type: 'object',
          properties: {
            node: { $ref: '#/$defs/Root/definitions/Node' },
          },
          definitions: {
            Node: {
              type: 'object',
              properties: {
                children: { type: 'array', items: { $ref: '#/$defs/Root/definitions/Node' } },
              },
            },
          },
        },
      },
    }
    const node = {
      type: 'object',
      properties: { children: { type: 'array', items: { $ref: '#/$defs/Node' } } },
    }
    expect(hoistNestedRefs(schema)).toStrictEqual({
      $defs: {
        Root: {
          type: 'object',
          properties: { node: { $ref: '#/$defs/Node' } },
          definitions: { Node: node },
        },
        Node: node,
      },
    })
  })

  it('numbers a hoisted name a definition already has', () => {
    const result = hoistNestedRefs({
      definitions: { Tag: { type: 'string' } },
      properties: {
        a: { $ref: '#/properties/b/definitions/Tag' },
        b: { definitions: { Tag: { type: 'integer' } } },
      },
    })
    expect(result.definitions).toStrictEqual({
      Tag: { type: 'string' },
      Tag2: { type: 'integer' },
    })
    expect(result.properties?.a).toStrictEqual({ $ref: '#/definitions/Tag2' })
  })

  it('leaves data keywords and definition references alone', () => {
    const schema: JSONSchema = {
      $defs: { A: { type: 'string' } },
      properties: {
        a: { $ref: '#/$defs/A' },
        b: { const: { $ref: '#/$defs/A/type' } },
      },
    }
    expect(hoistNestedRefs(schema)).toBe(schema)
  })
})
