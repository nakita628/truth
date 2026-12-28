import { describe, expect, it } from 'vite-plus/test'

import type { Schema } from '../openapi/index.js'
import { directionSchema } from './direction.js'

const id = { type: 'integer', readOnly: true } as const
const name = { type: 'string' } as const
const draft = { type: 'string', writeOnly: true } as const

const schemas: { readonly [k: string]: Schema } = {
  Id: id,
  // Marks `id`, and requires nothing.
  Element: { type: 'object', properties: { id, name } },
  Pet: { type: 'object', required: ['id', 'name', 'draft'], properties: { id, name, draft } },
  Owner: { type: 'object', properties: { pet: { $ref: '#/components/schemas/Pet' } } },
  Tag: { type: 'string' },
}

const element = { $ref: '#/components/schemas/Element' } as const
const pet = { $ref: '#/components/schemas/Pet' } as const

describe('directionSchema', () => {
  it('requires a readOnly property in a response only, and a writeOnly one in a request only', () => {
    const properties = { id, name, draft }
    const schema: Schema = { type: 'object', required: ['id', 'name', 'draft'], properties }
    expect(directionSchema(schema, 'request', undefined)).toStrictEqual({
      type: 'object',
      required: ['name', 'draft'],
      properties,
    })
    expect(directionSchema(schema, 'response', undefined)).toStrictEqual({
      type: 'object',
      required: ['id', 'name'],
      properties,
    })
  })

  it.each<readonly [string, Schema, Schema]>([
    [
      'by the component it refers to',
      { required: ['id', 'name'], properties: { id: { $ref: '#/components/schemas/Id' }, name } },
      { required: ['name'], properties: { id: { $ref: '#/components/schemas/Id' }, name } },
    ],
    [
      'by a member of its allOf',
      {
        required: ['id', 'name'],
        properties: { id: { allOf: [{ $ref: '#/components/schemas/Id' }] }, name },
      },
      {
        required: ['name'],
        properties: { id: { allOf: [{ $ref: '#/components/schemas/Id' }] }, name },
      },
    ],
    // The shape of kin-openapi issue 925
    [
      'by a component beside the allOf member that requires it',
      { allOf: [element, { required: ['id', 'name'] }] },
      { allOf: [element, { required: ['name'] }] },
    ],
    // The shape of express-openapi-validator issue 883
    [
      'by a component under the schema that requires it',
      { type: 'object', required: ['id', 'name'], allOf: [element] },
      { type: 'object', required: ['name'], allOf: [element] },
    ],
    [
      'beside the then, the else and the dependentSchemas that require it',
      {
        properties: { id, name },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword
        then: { required: ['id', 'name'] },
        else: { required: ['id', 'a'] },
        dependentSchemas: { a: { required: ['id', 'b'] } },
      },
      {
        properties: { id, name },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword
        then: { required: ['name'] },
        else: { required: ['a'] },
        dependentSchemas: { a: { required: ['b'] } },
      },
    ],
  ])('reads a property marked %s', (_, schema, expected) => {
    expect(directionSchema(schema, 'request', schemas)).toStrictEqual(expected)
  })

  it('leaves no empty required, which OpenAPI 3.0 does not take', () => {
    expect(
      directionSchema({ allOf: [element, { required: ['id'] }] }, 'request', schemas),
    ).toStrictEqual({ allOf: [element, {}] })
  })

  it('reads every schema inside, and an alternative by the properties it marks itself', () => {
    const before = { required: ['id', 'name'], properties: { id, name } } as const
    const after = { required: ['name'], properties: { id, name } } as const
    expect(
      directionSchema(
        {
          properties: { owner: before, tags: { type: 'array', items: before } },
          additionalProperties: before,
          oneOf: [before, { required: ['name'] }],
        },
        'request',
        schemas,
      ),
    ).toStrictEqual({
      properties: { owner: after, tags: { type: 'array', items: after } },
      additionalProperties: after,
      oneOf: [after, { required: ['name'] }],
    })
  })

  // `required` asks there whether the property is present, which a direction does not change:
  // without it, `not` would take no value, and both alternatives would take one.
  it.each<readonly [string, Schema]>([
    ['a not', { properties: { id }, not: { required: ['id'] } }],
    ['an if', { properties: { id }, if: { required: ['id'] } }],
    ['a oneOf', { properties: { id }, oneOf: [{ required: ['id'] }, { required: ['name'] }] }],
    ['an anyOf', { properties: { id }, anyOf: [{ required: ['id'] }, { required: ['name'] }] }],
    ['a reference in a not', { properties: { id }, not: pet }],
  ])('leaves %s that tells values apart by a property as it is', (_, schema) => {
    expect(directionSchema(schema, 'request', schemas)).toBe(schema)
  })

  it.each<readonly [string, Schema]>([
    ['requires no marked property', { required: ['name'], properties: { id, name } }],
    [
      'requires a property marked for the other direction',
      { required: ['draft'], properties: { draft } },
    ],
    [
      'refers to a component that reads the same',
      { properties: { tag: { $ref: '#/components/schemas/Tag' } } },
    ],
    ['names no property for its required', { required: ['id'] }],
  ])('hands back the schema itself when it %s', (_, schema) => {
    expect(directionSchema(schema, 'request', schemas)).toBe(schema)
  })

  it('names the form a component has for the direction', () => {
    expect(directionSchema(pet, 'request', schemas)).toStrictEqual({
      $ref: '#/components/schemas/PetRequest',
    })
    expect(directionSchema(pet, 'response', schemas)).toStrictEqual({
      $ref: '#/components/schemas/PetResponse',
    })
    // `Owner` reads otherwise as what it refers to does.
    expect(
      directionSchema(
        { type: 'array', items: { $ref: '#/components/schemas/Owner' } },
        'request',
        schemas,
      ),
    ).toStrictEqual({ type: 'array', items: { $ref: '#/components/schemas/OwnerRequest' } })
  })

  it('names it apart from every component of the document', () => {
    const taken = {
      ...schemas,
      PetRequest: { type: 'string' },
      'pet-request-2': { type: 'string' },
    }
    expect(directionSchema(pet, 'request', taken as typeof schemas)).toStrictEqual({
      $ref: '#/components/schemas/PetRequest3',
    })
  })

  it('keeps the value a discriminator tells a member by', () => {
    const cat = { $ref: '#/components/schemas/Cat' } as const
    const dog = { $ref: '#/components/schemas/Dog' } as const
    const union = { oneOf: [cat, dog, element], discriminator: { propertyName: 'kind' } } as const
    const members = {
      ...schemas,
      Cat: { type: 'object', required: ['id'], properties: { id, kind: { type: 'string' } } },
      Dog: { type: 'object', required: ['id'], properties: { id, kind: { const: 'dog' } } },
    }
    expect(directionSchema(union, 'request', members as typeof schemas)).toStrictEqual({
      oneOf: [
        { $ref: '#/components/schemas/CatRequest' },
        { $ref: '#/components/schemas/DogRequest' },
        element,
      ],
      discriminator: {
        propertyName: 'kind',
        mapping: {
          dog: '#/components/schemas/DogRequest',
          Cat: '#/components/schemas/CatRequest',
        },
      },
    })
  })

  it('reads a pointer into a component as the part it points at', () => {
    const envelope = { ...schemas, Envelope: { properties: { data: schemas.Pet } } }
    expect(
      directionSchema(
        { $ref: '#/components/schemas/Envelope/properties/data' },
        'request',
        envelope as typeof schemas,
      ),
    ).toStrictEqual({ ...schemas.Pet, required: ['name', 'draft'] })
  })
})
