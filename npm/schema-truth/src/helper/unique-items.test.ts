import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { hasScalarItems, readsItemsAsSent, uniqueElementsTest } from './unique-items.js'

const definitions = { Tag: { type: 'string' }, Line: { type: 'object' } } satisfies {
  [name: string]: JSONSchema
}

describe('hasScalarItems (#641)', () => {
  it.each<[JSONSchema, boolean]>([
    [{ type: 'array', items: { type: 'string' } }, true],
    [{ type: 'array', items: { type: ['integer', 'null'] } }, true],
    [{ type: 'array', items: { enum: ['a', 1, null] } }, true],
    [{ type: 'array', items: { $ref: '#/$defs/Tag' } }, true],
    [{ type: 'array', items: { $ref: '#/$defs/Line' } }, false],
    [{ type: 'array', items: { type: 'object' } }, false],
    [{ type: 'array', items: { enum: ['a', { a: 1 }] } }, false],
    [{ type: 'array', items: { anyOf: [{ type: 'string' }] } }, false],
    [{ type: 'array', items: {} }, false],
    [{ type: 'array' }, false],
    [{ type: 'array', prefixItems: [{ type: 'string' }], items: { type: 'string' } }, false],
  ])('%j → %j', (schema, expected) => {
    expect(hasScalarItems(schema, definitions)).toBe(expected)
  })
})

describe('readsItemsAsSent (#641)', () => {
  it.each<[JSONSchema, boolean]>([
    [{ type: 'array' }, true],
    [{ type: 'array', items: {} }, true],
    [{ type: 'array', items: { type: 'string' } }, true],
    [{ type: 'array', items: { $ref: '#/$defs/Tag' } }, true],
    [{ type: 'array', items: { type: 'object', properties: { a: {} } } }, false],
    [{ type: 'array', items: { type: 'array', items: { type: 'integer' } } }, false],
    [{ type: 'array', items: { $ref: '#/$defs/Line' } }, false],
    [{ type: 'array', prefixItems: [{ type: 'string' }] }, false],
  ])('%j → %j', (schema, expected) => {
    expect(readsItemsAsSent(schema, definitions)).toBe(expected)
  })
})

describe('uniqueElementsTest (#641)', () => {
  it('compares arrays in order, plain objects in any key order and the rest by ===', () => {
    expect(uniqueElementsTest('val')).toBe(
      "((elements: readonly unknown[]) => { const isPlain = (value: object) => { const proto = globalThis.Object.getPrototypeOf(value); return proto === globalThis.Object.prototype || proto === null }; const equal = (a: unknown, b: unknown): boolean => a === b || (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null && (globalThis.Array.isArray(a) ? globalThis.Array.isArray(b) && a.length === b.length && a.every((element, i) => equal(element, b[i])) : !globalThis.Array.isArray(b) && isPlain(a) && isPlain(b) && globalThis.Object.keys(a).length === globalThis.Object.keys(b).length && globalThis.Object.keys(a).every((key) => globalThis.Object.hasOwn(b, key) && equal(globalThis.Reflect.get(a, key), globalThis.Reflect.get(b, key))))); return elements.every((element, i) => elements.findIndex((other) => equal(element, other)) === i) })(val)",
    )
  })
})
