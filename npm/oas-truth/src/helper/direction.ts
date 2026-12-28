import { toIdentifierPascalCase } from 'schema-truth'

import type { Schema } from '../openapi/index.js'
import { claimName, isRecord } from '../utils/index.js'
import {
  componentSchemaKey,
  isSchema,
  listOf,
  mapSchema,
  ownSchema,
  pinOwnDiscriminatorValues,
  pinRenamedMemberValues,
  readSchema,
  readSchemas,
  rewriteCollisionRef,
  schemaIdentifiersOf,
} from './discriminator.js'

/** The way a value is sent: with a request (its body, a parameter) or with a response. */
export type Direction = 'request' | 'response'

/**
 * What marks a property a direction does without, and what the name of a component's form for
 * the direction ends with. "If the property is marked as `readOnly` being `true` and is in the
 * `required` list, the `required` will take effect on the response only", and `writeOnly` on the
 * request only (OpenAPI 3.0.3, Schema Object). OpenAPI 3.1 leaves it to the tool ("Validating
 * `readOnly` and `writeOnly`"), and a document that marks a property and requires it means the
 * same there, so every version is read so.
 */
const DIRECTIONS = {
  request: { mark: 'readOnly', suffix: 'Request' },
  response: { mark: 'writeOnly', suffix: 'Response' },
} as const

/**
 * Whether a direction reads the schema under `keyword`. A `not` or an `if` asks whether a value
 * is as its schema says, where `required` asks for the presence of a property: neither is what
 * the direction does without.
 */
function isRead(keyword: string) {
  return keyword !== 'not' && keyword !== 'if'
}

/**
 * The keywords whose schemas say more of the very value they stand beside. An alternative
 * (`anyOf`, `oneOf`) is none: `oneOf: [{ required: ['id'] }, { required: ['name'] }]` tells the
 * alternatives apart by the property that is there.
 */
const SAME_VALUE_KEYS: ReadonlySet<string> = new Set(['allOf', 'then', 'else', 'dependentSchemas'])

/**
 * `schema` and what it is made of: the component its `$ref` names and its `allOf` members, each
 * with its own. All of them hold of one value, so what one says of a property is said of it.
 */
function partsOf(
  schema: Schema,
  schemas: { readonly [k: string]: Schema },
  visited = new Set<Schema>(),
): readonly Schema[] {
  if (visited.has(schema)) return []
  visited.add(schema)
  const key = typeof schema.$ref === 'string' ? componentSchemaKey(schema.$ref) : undefined
  const parts = [...listOf(schema.allOf), key === undefined ? undefined : ownSchema(schemas, key)]
  return [schema, ...parts.filter(isSchema).flatMap((part) => partsOf(part, schemas, visited))]
}

/**
 * `schema` with no `required` left on a property the direction does without, the components it
 * refers to where the direction reads them, and whether a `required` was taken out. The
 * property itself stays: a value that holds it is taken, and it is checked then.
 */
function withoutRequired(
  schema: Schema,
  direction: Direction,
  schemas: { readonly [k: string]: Schema },
) {
  const { mark } = DIRECTIONS[direction]
  const references = new Set<string>()
  const state = { isChanged: false }
  const read = mapSchema(
    schema,
    (node) => {
      const key = typeof node.$ref === 'string' ? componentSchemaKey(node.$ref) : undefined
      if (key !== undefined) references.add(key)
      const marked = new Set(
        partsOf(node, schemas)
          .flatMap((part) => Object.entries(isRecord(part.properties) ? part.properties : {}))
          .flatMap(([name, property]) =>
            isSchema(property) && partsOf(property, schemas).some((part) => part[mark] === true)
              ? [name]
              : [],
          ),
      )
      if (marked.size === 0) return node
      return mapSchema(
        node,
        (each) => {
          // The document is not sanitized yet, so `required` may be no list of names.
          const names = listOf(each.required).filter((name) => typeof name === 'string')
          const kept = names.filter((name) => !marked.has(name))
          if (kept.length === names.length) return each
          state.isChanged = true
          const { required: _required, ...rest } = each
          return kept.length === 0 ? rest : { ...each, required: kept }
        },
        (keyword) => SAME_VALUE_KEYS.has(keyword),
      )
    },
    isRead,
  )
  return { schema: read, references, isChanged: state.isChanged }
}

/**
 * `schema` with each reference to a component in `names` naming its form there instead, where
 * the direction reads it. A discriminator keeps the value it tells the component by.
 */
function withForms(
  schema: Schema,
  names: ReadonlyMap<string, string>,
  schemas: { readonly [k: string]: Schema },
) {
  // The members of a discriminator are pinned by the names they have before they are renamed.
  const pinned = mapSchema(
    schema,
    (node) => pinRenamedMemberValues(pinOwnDiscriminatorValues(node, schemas), names),
    isRead,
  )
  return mapSchema(pinned, (node) => rewriteCollisionRef(node, names), isRead)
}

/** The keys of the components in `read` that change, and of every one that refers to one that does. */
function changedKeys(
  read: ReadonlyMap<string, ReturnType<typeof withoutRequired>>,
  known: ReadonlySet<string> = new Set(),
): ReadonlySet<string> {
  const changed = new Set(
    [...read].flatMap(([key, { references, isChanged }]) =>
      isChanged || [...references].some((reference) => known.has(reference)) ? [key] : [],
    ),
  )
  return changed.size === known.size ? changed : changedKeys(read, changed)
}

const directionMaps = new WeakMap<
  object,
  {
    readonly schemas: { readonly [k: string]: Schema }
    readonly names: { readonly [K in Direction]: ReadonlyMap<string, string> }
  }
>()

/**
 * The forms of `components.schemas` for each direction: the name of each by the key of its
 * component, and the schemas with every form after them. Built once for a `schemas` object, and
 * known by the schemas it gives too, which hold every form already.
 */
function formsOf(schemas: { readonly [k: string]: Schema }) {
  const known = directionMaps.get(schemas)
  if (known !== undefined) return known
  const held = readSchemas(schemas)
  const identifiers = schemaIdentifiersOf(schemas)
  const used = new Set([...Object.keys(schemas), ...identifiers.values()])
  const makeForms = (direction: Direction) => {
    const read = new Map(
      Object.entries(held).map(([key, schema]) => [key, withoutRequired(schema, direction, held)]),
    )
    const names = new Map<string, string>()
    for (const key of changedKeys(read)) {
      const ident = identifiers.get(key) ?? toIdentifierPascalCase(key)
      const name = claimName(`${ident}${DIRECTIONS[direction].suffix}`, used)
      used.add(name)
      names.set(key, name)
    }
    const forms = [...names].map(
      ([key, name]) => [name, withForms(read.get(key)?.schema ?? {}, names, held)] as const,
    )
    return { names, forms }
  }
  const request = makeForms('request')
  const response = makeForms('response')
  const forms = [...request.forms, ...response.forms]
  const found = {
    schemas: forms.length === 0 ? schemas : { ...schemas, ...Object.fromEntries(forms) },
    names: { request: request.names, response: response.names },
  }
  directionMaps.set(schemas, found)
  directionMaps.set(found.schemas, found)
  return found
}

/**
 * `components.schemas`, and after them the form of each component a direction reads otherwise:
 * `Pet`, whose required `id` is `readOnly`, is `PetRequest` in a request. A component that
 * refers to one of them has a form too. `schemas` with none come back themselves.
 */
export function directionSchemas(schemas: { readonly [k: string]: Schema }) {
  return formsOf(schemas).schemas
}

/**
 * `schema` as a request or a response reads it: a required property marked `readOnly` may be
 * left out of a request, and one marked `writeOnly` out of a response (#823). The mark counts
 * wherever the property gets it: on its own schema, a component it refers to, or a member of an
 * `allOf`. A component that reads otherwise is referred to by the name of its form for the
 * direction, which `makeSchemaDeclarations` declares (`PetRequest` as `PetRequestSchema`). The
 * schema itself comes back when the direction changes nothing in it.
 */
export function directionSchema(
  schema: Schema,
  direction: Direction,
  schemas: { readonly [k: string]: Schema } | undefined,
): Schema {
  const held = schemas === undefined ? {} : readSchemas(schemas)
  const read = withoutRequired(readSchema(schema, schemas), direction, held)
  const names =
    schemas === undefined ? new Map<string, string>() : formsOf(schemas).names[direction]
  const isSame = !read.isChanged && ![...read.references].some((key) => names.has(key))
  return isSame ? schema : withForms(read.schema, names, held)
}
