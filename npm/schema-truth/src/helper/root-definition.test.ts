import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { schemaConstNamer } from './document.js'
import { withRootDefinition } from './root-definition.js'

describe('withRootDefinition', () => {
  it('names the root as a definition when a definition refers to it', () => {
    expect(
      withRootDefinition(
        {
          title: 'Node',
          oneOf: [{ $ref: '#/$defs/Branch' }, { $ref: '#' }],
          $defs: {
            Branch: { type: 'array', items: { $ref: '#' } },
            Other: { $ref: '' },
          },
        },
        'Node',
        String,
      ),
    ).toStrictEqual({
      title: 'Node',
      $ref: '#/$defs/Node',
      $defs: {
        Branch: { type: 'array', items: { $ref: '#/$defs/Node' } },
        Other: { $ref: '#/$defs/Node' },
        Node: { title: 'Node', oneOf: [{ $ref: '#/$defs/Branch' }, { $ref: '#/$defs/Node' }] },
      },
    })
  })

  it('keeps the container the document uses', () => {
    expect(
      withRootDefinition(
        { type: 'object', definitions: { A: { type: 'array', items: { $ref: '#' } } } },
        'Schema',
        String,
      ),
    ).toStrictEqual({
      $ref: '#/definitions/Schema',
      definitions: {
        A: { type: 'array', items: { $ref: '#/definitions/Schema' } },
        Schema: { type: 'object' },
      },
    })
  })

  it.each<[string, JSONSchema]>([
    // The root's own `#` is the root already.
    ['only the root refers to itself', { type: 'array', items: { $ref: '#' }, $defs: { A: {} } }],
    ['no definition refers to the root', { $ref: '#/$defs/A', $defs: { A: { type: 'string' } } }],
    // A `$ref` string held as data is not a reference.
    ['the reference is data', { type: 'object', $defs: { A: { const: { $ref: '#' } } } }],
    [
      'a definition has the root name',
      { type: 'object', $defs: { Root: { type: 'array', items: { $ref: '#' } } } },
    ],
  ])('returns the document as given when %s', (_, schema) => {
    expect(withRootDefinition(schema, 'Root', String)).toBe(schema)
  })

  it('returns the document as given when a definition is declared under the root name', () => {
    const schema: JSONSchema = {
      title: 'Root',
      $defs: { Root: { type: 'array', items: { $ref: '#' } } },
    }
    expect(withRootDefinition(schema, 'RootSchema', schemaConstNamer(false))).toBe(schema)
  })
})
