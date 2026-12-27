import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import {
  notPredicate,
  soleKeyword,
  splitMemberNots,
  valueListLiteral,
  withKeysOfNot,
} from './not.js'

describe('valueListLiteral', () => {
  it.concurrent.each<[readonly unknown[], boolean, string]>([
    [[1, 2], false, '[1,2]'],
    [[1, 2], true, '[1n,2n]'],
    [[1e21, 1.5, 'a'], true, '[1000000000000000000000n,1.5,"a"]'],
  ])('valueListLiteral(%o, %o) -> %s', (values, bigint, expected) => {
    expect(valueListLiteral(values, bigint)).toBe(expected)
  })
})

describe('soleKeyword', () => {
  it.concurrent.each<[JSONSchema, string | undefined]>([
    [{ type: 'string' }, 'type'],
    [{ type: 'string', description: 'text', title: 'T' }, 'type'],
    [{ const: 1, 'x-error-message': 'one' }, 'const'],
    [{ type: 'string', maxLength: 1 }, undefined],
    [{ type: 'string', enum: ['a'] }, undefined],
    [{ type: 'string', $defs: { A: {} } }, 'type'],
    [{}, undefined],
  ])('soleKeyword(%o) -> %s', (schema, expected) => {
    expect(soleKeyword(schema)).toBe(expected)
  })
})

describe('notPredicate', () => {
  it.concurrent.each<[JSONSchema, string | undefined]>([
    [{ const: 'a' }, '(val) => val !== "a"'],
    [{ const: null }, '(val) => val !== null'],
    [{ type: 'string' }, "(val) => typeof val !== 'string'"],
    // `!==` compares an object or an array by reference, so it is read whole (#723).
    [{ const: { a: 1 } }, undefined],
    [{ const: ['a'] }, undefined],
  ])('notPredicate(%o) -> %s', (inner, expected) => {
    expect(notPredicate(inner, 'val', 'val')).toBe(expected)
  })
})

describe('splitMemberNots (#723)', () => {
  const text: JSONSchema = { type: 'string' }

  it('takes the not beside a combinator out of a member, at any depth of allOf', () => {
    const union: JSONSchema = { anyOf: [text], not: text, 'x-not-message': 'no text' }
    const nested: JSONSchema = { oneOf: [text], not: { const: 'a' } }
    expect(splitMemberNots([union, { allOf: [nested, text] }])).toStrictEqual({
      members: [{ anyOf: [text] }, { allOf: [{ oneOf: [text] }, text] }],
      owners: [union, nested],
    })
  })

  it('leaves a not beside no combinator with its member', () => {
    const named: JSONSchema = { type: 'string', not: { const: 'a' } }
    expect(splitMemberNots([named, { not: text }])).toStrictEqual({
      members: [named, { not: text }],
      owners: [],
    })
  })

  it('makes what comes out of a nullable member nullable', () => {
    const union: JSONSchema = { anyOf: [text], not: { const: 'a' } }
    expect(splitMemberNots([{ allOf: [union], nullable: true }])).toStrictEqual({
      members: [{ allOf: [{ anyOf: [text] }], nullable: true }],
      owners: [{ ...union, nullable: true }],
    })
  })
})

describe('withKeysOfNot (#767)', () => {
  const node: JSONSchema = { type: 'object', properties: { a: { type: 'integer' } } }

  it.each<JSONSchema>([
    { required: ['b'] },
    { properties: { b: { type: 'string' } } },
    { minProperties: 2 },
    { dependentRequired: { a: ['b'] } },
    { dependentSchemas: { a: { required: ['b'] } } },
    { anyOf: [{ required: ['a'] }, { not: { required: ['b'] } }] },
    { $ref: '#/$defs/B' },
  ])('opens the object for %j', (not) => {
    expect(withKeysOfNot(node, not)).toStrictEqual({ ...node, additionalProperties: true })
  })

  it.each<[string, JSONSchema, JSONSchema]>([
    ['a not on declared keys', node, { properties: { a: { const: 1 } }, required: ['a'] }],
    ['a closed object', { ...node, additionalProperties: false }, { required: ['b'] }],
    ['a node of another type', { type: 'integer' }, { required: ['b'] }],
  ])('leaves %s', (_name, schema, not) => {
    expect(withKeysOfNot(schema, not)).toBe(schema)
  })
})
