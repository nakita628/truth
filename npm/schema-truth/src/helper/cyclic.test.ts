import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { cyclicDefinitionNames, hasRootSelfReference } from './cyclic.js'

describe('hasRootSelfReference', () => {
  it('finds a whole-document reference nested in the body', () => {
    expect(
      hasRootSelfReference({
        type: 'object',
        properties: { children: { type: 'array', items: { $ref: '#' } } },
      }),
    ).toBe(true)
  })

  it('treats an empty $ref as a self reference', () => {
    expect(hasRootSelfReference({ type: 'object', properties: { self: { $ref: '' } } })).toBe(true)
  })

  it('returns false without a self reference', () => {
    expect(
      hasRootSelfReference({
        type: 'object',
        properties: { a: { $ref: '#/$defs/A' } },
      }),
    ).toBe(false)
  })

  it('ignores self references that only occur inside definitions/$defs', () => {
    expect(
      hasRootSelfReference({
        type: 'object',
        properties: { a: { type: 'string' } },
        $defs: { A: { $ref: '#' } },
        definitions: { B: { $ref: '#' } },
      }),
    ).toBe(false)
  })

  it.each<[JSONSchema, boolean]>([
    [{ type: 'object', example: { $ref: '#' } }, false],
    [{ type: 'object', properties: { a: { default: { $ref: '#' } } } }, false],
    [{ type: 'object', properties: { example: { $ref: '#' } } }, true],
    [{ type: 'object', properties: { properties: { example: { $ref: '#' } } } }, false],
  ])('reads data as data, and a property by its name: %o', (schema, expected) => {
    expect(hasRootSelfReference(schema)).toBe(expected)
  })

  it('honours a custom self-reference predicate', () => {
    const schema: JSONSchema = {
      type: 'object',
      properties: { self: { $ref: '#/components/schemas/User' } },
    }
    expect(hasRootSelfReference(schema)).toBe(false)
    expect(hasRootSelfReference(schema, (ref) => ref === '#/components/schemas/User')).toBe(true)
  })
})

describe('cyclicDefinitionNames', () => {
  it('returns an empty set without definitions', () => {
    expect([...cyclicDefinitionNames({ type: 'object' })]).toStrictEqual([])
  })

  it('returns an empty set for an acyclic chain', () => {
    expect([
      ...cyclicDefinitionNames({
        $defs: {
          A: { properties: { b: { $ref: '#/$defs/B' } } },
          B: { properties: { c: { $ref: '#/$defs/C' } } },
          C: { type: 'string' },
        },
      }),
    ]).toStrictEqual([])
  })

  it('finds a mutual cycle', () => {
    expect(
      [
        ...cyclicDefinitionNames({
          $defs: {
            A: { properties: { b: { $ref: '#/$defs/B' } } },
            B: { properties: { a: { $ref: '#/$defs/A' } } },
          },
        }),
      ].sort(),
    ).toStrictEqual(['A', 'B'])
  })

  it('finds a self loop', () => {
    expect([
      ...cyclicDefinitionNames({
        definitions: { Node: { properties: { next: { $ref: '#/definitions/Node' } } } },
      }),
    ]).toStrictEqual(['Node'])
  })

  it('reports only the definitions on the cycle', () => {
    expect(
      [
        ...cyclicDefinitionNames({
          $defs: {
            Entry: { properties: { a: { $ref: '#/$defs/A' } } },
            A: { properties: { b: { $ref: '#/$defs/B' } } },
            B: { properties: { a: { $ref: '#/$defs/A' } } },
            Leaf: { type: 'string' },
          },
        }),
      ].sort(),
    ).toStrictEqual(['A', 'B'])
  })

  it('follows the bare #Name shorthand', () => {
    expect(
      [
        ...cyclicDefinitionNames({
          definitions: {
            A: { properties: { b: { $ref: '#B' } } },
            B: { properties: { a: { $ref: '#A' } } },
          },
        }),
      ].sort(),
    ).toStrictEqual(['A', 'B'])
  })

  it('ignores references to names that are not defined locally', () => {
    expect([
      ...cyclicDefinitionNames({
        $defs: { A: { properties: { x: { $ref: '#/$defs/Missing' } } } },
      }),
    ]).toStrictEqual([])
  })

  it('finds a cycle reached through an array item', () => {
    expect([
      ...cyclicDefinitionNames({
        $defs: {
          Node: {
            properties: { children: { type: 'array', items: { $ref: '#/$defs/Node' } } },
          },
        },
      }),
    ]).toStrictEqual(['Node'])
  })

  // `P` leads back to itself through `Q`, which is read, and closed, before `P` is reached:
  // a walk that only marks the path it is on when an edge leads back misses it.
  it.each<[string, JSONSchema]>([
    [
      'the definition reached last',
      {
        $defs: {
          A: { properties: { q: { $ref: '#/$defs/Q' }, p: { $ref: '#/$defs/P' } } },
          Q: { properties: { a: { $ref: '#/$defs/A' } } },
          P: { properties: { q: { $ref: '#/$defs/Q' } } },
        },
      },
    ],
    [
      'the definition reached first',
      {
        $defs: {
          A: { properties: { p: { $ref: '#/$defs/P' }, q: { $ref: '#/$defs/Q' } } },
          Q: { properties: { a: { $ref: '#/$defs/A' } } },
          P: { properties: { q: { $ref: '#/$defs/Q' } } },
        },
      },
    ],
  ])('finds every definition of a cycle, in whatever order they are written: %s', (_, schema) => {
    expect([...cyclicDefinitionNames(schema)].sort()).toStrictEqual(['A', 'P', 'Q'])
  })

  it('reads a name every object inherits as no definition', () => {
    expect([
      ...cyclicDefinitionNames({
        $defs: { A: { properties: { x: { $ref: '#/$defs/constructor' } } } },
      }),
    ]).toStrictEqual([])
  })

  // A `$ref` writes a name percent-encoded (RFC 6901 §6); the key it names is not.
  it('finds a cycle through a percent-encoded reference', () => {
    expect(
      [
        ...cyclicDefinitionNames({
          $defs: {
            'My Pet': { properties: { owner: { $ref: '#/$defs/Owner' } } },
            Owner: { properties: { pet: { $ref: '#/$defs/My%20Pet' } } },
          },
        }),
      ].sort(),
    ).toStrictEqual(['My Pet', 'Owner'])
  })

  it('finds a cycle through a reference to a name with a slash', () => {
    expect(
      [
        ...cyclicDefinitionNames({
          $defs: {
            'pets/dog': { properties: { owner: { $ref: '#/$defs/m~0n' } } },
            'm~n': { properties: { pet: { $ref: '#/$defs/pets~1dog' } } },
          },
        }),
      ].sort(),
    ).toStrictEqual(['m~n', 'pets/dog'])
  })

  // An anchor is no JSON Pointer, and has no escapes.
  it('reads a tilde of an anchor as it is written', () => {
    expect([
      ...cyclicDefinitionNames({
        $defs: { 'a~1b': { properties: { next: { $ref: '#a~1b' } } } },
      }),
    ]).toStrictEqual(['a~1b'])
  })

  it('reads a reference whose encoding is malformed as it is written', () => {
    expect([
      ...cyclicDefinitionNames({
        $defs: { '100%': { properties: { next: { $ref: '#/$defs/100%' } } } },
      }),
    ]).toStrictEqual(['100%'])
  })

  it('finds a cycle reached through a combinator array', () => {
    expect(
      [
        ...cyclicDefinitionNames({
          $defs: {
            A: { anyOf: [{ type: 'null' }, { $ref: '#/$defs/B' }] },
            B: { allOf: [{ $ref: '#/$defs/A' }] },
          },
        }),
      ].sort(),
    ).toStrictEqual(['A', 'B'])
  })
})
