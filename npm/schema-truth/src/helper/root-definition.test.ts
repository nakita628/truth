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

  // #717: a definition that only spells the root's `const` is another schema.
  it.each<[string, string, string]>([
    ['the name of the root', 'Tree', 'TreeSchema'],
    ['a number where a definition has the name', 'TreeSchema', 'Tree2'],
  ])('names the root beside a definition that spells its const by %s', (_, held, added) => {
    expect(
      withRootDefinition(
        {
          title: 'Tree',
          type: 'object',
          properties: { child: { $ref: `#/$defs/${held}` } },
          $defs: { [held]: { type: 'array', items: { $ref: '#' } } },
        },
        'TreeSchema',
        schemaConstNamer(false),
      ),
    ).toStrictEqual({
      title: 'Tree',
      $ref: `#/$defs/${added}`,
      $defs: {
        [held]: { type: 'array', items: { $ref: `#/$defs/${added}` } },
        [added]: {
          title: 'Tree',
          type: 'object',
          properties: { child: { $ref: `#/$defs/${held}` } },
        },
      },
    })
  })

  it('points a # in another definition at the one that is the root', () => {
    expect(
      withRootDefinition(
        {
          title: 'Tree',
          $ref: '#/$defs/Tree',
          $defs: {
            Tree: { type: 'object', properties: { left: { $ref: '#/$defs/Branch' } } },
            Branch: { type: 'array', items: { $ref: '#' } },
          },
        },
        'TreeSchema',
        schemaConstNamer(false),
      ),
    ).toStrictEqual({
      title: 'Tree',
      $ref: '#/$defs/Tree',
      $defs: {
        Tree: { type: 'object', properties: { left: { $ref: '#/$defs/Branch' } } },
        Branch: { type: 'array', items: { $ref: '#/$defs/Tree' } },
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
