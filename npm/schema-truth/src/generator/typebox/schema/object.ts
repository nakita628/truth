import { hasCombinator, readsObjectKeys, isPlainObject } from '../../../guard/index.js'
import { makeOwnKey, nestedTypeboxOptions } from '../../../helper/index.js'
import { typeboxDefaultOpt, typeboxMetaOpts, typeboxRefOpt } from '../../../helper/meta.js'
import { typeboxPatternKey } from '../../../helper/regex.js'
import type { TypeboxOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { quotedOwnKey } from '../../../utils/index.js'
import { typebox } from './typebox.js'

/**
 * Generate a TypeBox object schema for a JSON Schema object node.
 *
 * Combinators (oneOf/anyOf/allOf/not) delegate to the main `typebox` entry.
 * JSON Schema 2020-12 keywords (`minProperties`, `maxProperties`,
 * `propertyNames`, `patternProperties`, `dependentRequired`) are emitted as
 * options on the `Type.Object(payload, opts)` constructor — TypeBox forwards
 * these to AJV at runtime.
 *
 * Note: TypeBox has no native runtime refinement API, so all advanced
 * keywords are passed through as JSON Schema options. Custom error messages
 * (via `x-*-message` extensions) are not emitted because TypeBox / AJV require
 * the optional `ajv-errors` plugin for that — we keep generation portable.
 */
export function object(
  schema: JSONSchema,
  rootName: string,
  isTypebox: boolean,
  options?: TypeboxOptions,
) {
  /**
   * The object's `x-*-message` extensions as one ajv-errors–compatible `errorMessage`
   * annotation, or `undefined` with none.
   */
  function objectErrorMessageOpt() {
    const objectErrorMessageEntries: string[] = []
    const objectErrorMessage = schema['x-error-message']
    if (objectErrorMessage) {
      objectErrorMessageEntries.push(`type:${JSON.stringify(objectErrorMessage)}`)
    }
    const objectMinPropertiesMessage = schema['x-minProperties-message']
    if (objectMinPropertiesMessage) {
      objectErrorMessageEntries.push(`minProperties:${JSON.stringify(objectMinPropertiesMessage)}`)
    }
    const objectMaxPropertiesMessage = schema['x-maxProperties-message']
    if (objectMaxPropertiesMessage) {
      objectErrorMessageEntries.push(`maxProperties:${JSON.stringify(objectMaxPropertiesMessage)}`)
    }
    const objectAdditionalPropertiesMessage = schema['x-additionalProperties-message']
    if (objectAdditionalPropertiesMessage) {
      objectErrorMessageEntries.push(
        `additionalProperties:${JSON.stringify(objectAdditionalPropertiesMessage)}`,
      )
    }
    const objectPropertyNamesMessage = schema['x-propertyNames-message']
    if (objectPropertyNamesMessage) {
      objectErrorMessageEntries.push(`propertyNames:${JSON.stringify(objectPropertyNamesMessage)}`)
    }
    const objectPatternPropertiesMessage = schema['x-patternProperties-message']
    if (objectPatternPropertiesMessage) {
      objectErrorMessageEntries.push(
        `patternProperties:${JSON.stringify(objectPatternPropertiesMessage)}`,
      )
    }
    const objectDependentRequiredMessage = schema['x-dependentRequired-message']
    if (objectDependentRequiredMessage) {
      objectErrorMessageEntries.push(
        `dependentRequired:${JSON.stringify(objectDependentRequiredMessage)}`,
      )
    }
    const objectDependentSchemasMessage = schema['x-dependentSchemas-message']
    if (objectDependentSchemasMessage) {
      objectErrorMessageEntries.push(
        `dependentSchemas:${JSON.stringify(objectDependentSchemasMessage)}`,
      )
    }
    const objectRequiredMessage = schema['x-required-message']
    if (objectRequiredMessage) {
      objectErrorMessageEntries.push(`required:${JSON.stringify(objectRequiredMessage)}`)
    }
    const objectPropertiesMessage = schema['x-properties-message']
    if (objectPropertiesMessage) {
      objectErrorMessageEntries.push(`properties:${JSON.stringify(objectPropertiesMessage)}`)
    }
    const objectNotMessage = schema['x-not-message']
    if (schema.not !== undefined && objectNotMessage) {
      objectErrorMessageEntries.push(`not:${JSON.stringify(objectNotMessage)}`)
    }
    const objectIfMessage = schema['x-if-message']
    const objectThenMessage = schema['x-then-message'] ?? objectIfMessage
    if (objectThenMessage) {
      objectErrorMessageEntries.push(`then:${JSON.stringify(objectThenMessage)}`)
    }
    const objectElseMessage = schema['x-else-message'] ?? objectIfMessage
    if (objectElseMessage) {
      objectErrorMessageEntries.push(`else:${JSON.stringify(objectElseMessage)}`)
    }
    const objectUnevaluatedPropertiesMessage = schema['x-unevaluatedProperties-message']
    if (objectUnevaluatedPropertiesMessage) {
      objectErrorMessageEntries.push(
        `unevaluatedProperties:${JSON.stringify(objectUnevaluatedPropertiesMessage)}`,
      )
    }
    return objectErrorMessageEntries.length > 0
      ? `errorMessage:{${objectErrorMessageEntries.join(',')}}`
      : undefined
  }

  /**
   * Build TypeBox option entries for advanced JSON Schema 2020-12 keywords.
   * Returns an array of `'key:value'` strings ready to be joined into `{...}`.
   */
  function buildAdvancedOpts(nested?: TypeboxOptions) {
    const propertyNamesOpt = propertyNamesOption(schema.propertyNames, nested)
    const patternPropertiesOpt = schema.patternProperties
      ? `patternProperties:{${Object.entries(schema.patternProperties)
          .map(
            ([pattern, propSchema]) =>
              `${quotedOwnKey(typeboxPatternKey(pattern))}:${typebox(propSchema, rootName, isTypebox, nested)}`,
          )
          .join(',')}}`
      : undefined
    const dependentRequiredOpt = schema.dependentRequired
      ? `dependentRequired:{${Object.entries(schema.dependentRequired)
          .map(([key, deps]) => `${quotedOwnKey(key)}:${JSON.stringify(deps)}`)
          .join(',')}}`
      : undefined
    // TypeBox checks `dependentSchemas` as JSON Schema reads it: an object with the key is
    // held to the schema beside it (#600).
    const dependentSchemasOpt = schema.dependentSchemas
      ? `dependentSchemas:{${Object.entries(schema.dependentSchemas)
          .map(([key, sub]) => `${quotedOwnKey(key)}:${typebox(sub, rootName, isTypebox, nested)}`)
          .join(',')}}`
      : undefined
    // A `false` branch is a schema too: one no value meets.
    const ifOpt =
      schema.if === undefined ? undefined : `if:${typebox(schema.if, rootName, isTypebox, nested)}`
    const thenOpt =
      schema.then === undefined
        ? undefined
        : `then:${typebox(schema.then, rootName, isTypebox, nested)}`
    const elseOpt =
      schema.else === undefined
        ? undefined
        : `else:${typebox(schema.else, rootName, isTypebox, nested)}`
    const notOpt =
      schema.not === undefined
        ? undefined
        : `not:${typebox(schema.not, rootName, isTypebox, nested)}`
    const requiredOpt =
      !schema.properties && Array.isArray(schema.required) && schema.required.length > 0
        ? `required:${JSON.stringify(schema.required)}`
        : undefined
    // TypeBox evaluates `unevaluatedProperties` itself, against `properties` and the patterns.
    const unevaluated = schema.unevaluatedProperties
    const unevaluatedOpt =
      unevaluated === false
        ? 'unevaluatedProperties:false'
        : typeof unevaluated === 'object'
          ? `unevaluatedProperties:${typebox(unevaluated, rootName, isTypebox, nested)}`
          : undefined
    return [
      typeof schema.minProperties === 'number'
        ? `minProperties:${schema.minProperties}`
        : undefined,
      typeof schema.maxProperties === 'number'
        ? `maxProperties:${schema.maxProperties}`
        : undefined,
      propertyNamesOpt,
      patternPropertiesOpt,
      dependentRequiredOpt,
      dependentSchemasOpt,
      ifOpt,
      thenOpt,
      elseOpt,
      notOpt,
      requiredOpt,
      unevaluatedOpt,
    ]
  }

  /**
   * The `propertyNames` option. Every key is a string, so a key schema is read as a string
   * one ({@link asKeySchema}); `false`, and an `enum` / `const` with no string value, allow no
   * key, and `true` every key. The document is parsed JSON, so anything can sit where the
   * type says a schema.
   */
  function propertyNamesOption(
    keySchema: JSONSchema | boolean | undefined,
    nested: TypeboxOptions | undefined,
  ) {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- parsed JSON: a null can sit where the type says a schema
    if (typeof keySchema !== 'object' || keySchema === null) {
      return keySchema === false ? 'propertyNames:Type.Never()' : undefined
    }
    const key = asKeySchema(keySchema)
    if (key === false) return 'propertyNames:Type.Never()'
    return `propertyNames:${typebox(key, rootName, isTypebox, nested)}`
  }

  /**
   * A key schema as a string one: no type of its own reads as `type: 'string'` (composition
   * members and `not` too), `enum` / `const` keep only their string values, and beside an
   * `allOf` or a union the own keywords become one more `allOf` member. `false` (or a schema reduced to it)
   * allows no key: it drops out of an `anyOf` / `oneOf`, makes an `allOf` allow none, and a
   * `not` of it allows every key. A `$ref` is left as it is. The document is parsed JSON, so
   * anything can sit where the type says a schema; a non-object reads as no constraint.
   */
  function asKeySchema(keySchema: JSONSchema | boolean | undefined): JSONSchema | false {
    if (keySchema === false) return false
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- parsed JSON: a null can sit where the type says a schema
    if (typeof keySchema !== 'object' || keySchema === null) return { type: 'string' }
    if (keySchema.$ref !== undefined) return keySchema
    const strings = keySchema.enum?.filter((value) => typeof value === 'string')
    if (strings?.length === 0) return false
    if (keySchema.const !== undefined && typeof keySchema.const !== 'string') return false
    const read = (list: readonly (JSONSchema | boolean)[] | undefined) => list?.map(asKeySchema)
    const anyOf = read(keySchema.anyOf)?.filter((member) => member !== false)
    const oneOf = read(keySchema.oneOf)?.filter((member) => member !== false)
    const allOf = read(keySchema.allOf)
    if (anyOf?.length === 0 || oneOf?.length === 0 || allOf?.includes(false) === true) return false
    // `not: true` allows no key; `not: false` (or a `not` that allows none) allows every key.
    // Parsed JSON can hold a boolean where the type says a schema, which `===` would not compare.
    if (Object.is(keySchema.not, true)) return false
    const negated = isPlainObject(keySchema.not) ? asKeySchema(keySchema.not) : undefined
    const { allOf: _allOf, anyOf: _anyOf, oneOf: _oneOf, not: _not, ...own } = keySchema
    const union: JSONSchema | undefined =
      anyOf !== undefined ? { anyOf } : oneOf !== undefined ? { oneOf } : undefined
    const ownRead: JSONSchema = {
      ...own,
      ...(keySchema.type === undefined && { type: 'string' }),
      ...(strings !== undefined && { enum: strings }),
      ...(negated !== undefined && negated !== false && { not: negated }),
    }
    // `typebox()` reads an `allOf` or a union alone, so the key schema's own keywords join
    // them as one more member, left out when they are only the string type read here.
    const hasOwn = Object.keys(own).length > 0 || ownRead.not !== undefined
    const members = [
      ...(hasOwn || (union === undefined && allOf === undefined) ? [ownRead] : []),
      ...(union === undefined ? [] : [union]),
      ...(allOf ?? []).filter((member) => member !== false),
    ]
    return members.length === 1 && members[0] !== undefined ? members[0] : { allOf: members }
  }

  const childOptions = nestedTypeboxOptions(options)

  const { not: _held, ...besideNot } = schema
  if (hasCombinator(besideNot)) return typebox(schema, rootName, isTypebox, options)

  // ── additionalProperties: schema → Type.Record(...) ──
  // With `properties` or patterns beside it, `additionalProperties` covers only the keys
  // they leave: an option of the object below, which TypeBox evaluates itself.
  if (
    typeof schema.additionalProperties === 'object' &&
    schema.properties === undefined &&
    schema.patternProperties === undefined
  ) {
    // A record has no keys of its own, and `Value.Check` ignores a `required` option on it
    // (#262). So a required key is declared as a property holding what every key holds, and
    // the rest stay under `additionalProperties`: the same schema, written so that TypeBox
    // reads `required` from the properties. `{ additionalProperties: string, required: ['a'] }`
    // no longer takes `{}`.
    const required = schema.required ?? []
    if (required.length > 0) {
      const { additionalProperties } = schema
      const properties = Object.fromEntries(required.map((key) => [key, additionalProperties]))
      return object({ ...schema, properties }, rootName, isTypebox, options)
    }
    const value = typebox(schema.additionalProperties, rootName, isTypebox, childOptions)
    const recordOpts = [
      ...typeboxRefOpt(options?.ref),
      ...buildAdvancedOpts(childOptions),
      ...typeboxMetaOpts(schema),
      ...typeboxDefaultOpt(schema, false, options?.definitions),
    ].filter((v) => v !== undefined)
    return recordOpts.length === 0
      ? `Type.Record(Type.String(),${value})`
      : `Type.Record(Type.String(),${value},{${recordOpts.join(',')}})`
  }

  // TypeBox reads `required` from the properties: with none, a required key is declared as
  // an unknown property, so `Value.Check` holds it (an `required` option alone is ignored).
  // A closed object, or one whose patterns read the key, is left as it is: a declared key
  // would escape `additionalProperties: false` and the patterns.
  const requiredKeys = schema.required ?? []
  // A declared property counts as evaluated, so `unevaluatedProperties` (other than
  // `true`) would let the required key through too (#261).
  const isOpen =
    (schema.additionalProperties === undefined || schema.additionalProperties === true) &&
    schema.patternProperties === undefined &&
    (schema.unevaluatedProperties === undefined || schema.unevaluatedProperties === true)
  if (!schema.properties && requiredKeys.length > 0 && isOpen) {
    const properties = Object.fromEntries(requiredKeys.map((key) => [key, {}]))
    return object({ ...schema, properties }, rootName, isTypebox, options)
  }

  if (!schema.properties) {
    // An open object is a record of any value, unless a keyword reads its keys: then it is an
    // object with those options.
    if (schema.additionalProperties === true && !readsObjectKeys(schema)) {
      const recordOpts = [
        ...typeboxRefOpt(options?.ref),
        ...typeboxMetaOpts(schema),
        ...typeboxDefaultOpt(schema, false, options?.definitions),
      ]
      return recordOpts.length === 0
        ? 'Type.Record(Type.String(),Type.Any())'
        : `Type.Record(Type.String(),Type.Any(),{${recordOpts.join(',')}})`
    }
    const emptyOpts = [
      ...typeboxRefOpt(options?.ref),
      schema.additionalProperties === false
        ? 'additionalProperties:false'
        : typeof schema.additionalProperties === 'object'
          ? `additionalProperties:${typebox(schema.additionalProperties, rootName, isTypebox, childOptions)}`
          : undefined,
      ...buildAdvancedOpts(childOptions),
      // The keywords report their messages with no `properties` beside them too (#375).
      objectErrorMessageOpt(),
      ...typeboxMetaOpts(schema),
      ...typeboxDefaultOpt(schema, false, options?.definitions),
    ].filter((v) => v !== undefined)
    return emptyOpts.length === 0 ? 'Type.Object({})' : `Type.Object({},{${emptyOpts.join(',')}})`
  }

  const required = new Set(schema.required)
  // A required key no property declares only has to be present, with any value.
  const undeclaredRequired = (schema.required ?? [])
    .filter((key) => !Object.hasOwn(schema.properties ?? {}, key))
    .map((key) => `${makeOwnKey(key)}:Type.Unknown()`)
  const props = [
    ...Object.entries(schema.properties)
      .map(([key, propSchema]) => {
        const parsed = typebox(propSchema, rootName, isTypebox, childOptions)
        if (!parsed) return null
        const safeKey = makeOwnKey(key)
        // A property with a default its output carries is already `Type.Optional` from its
        // own emitter, so it is not wrapped a second time.
        return required.has(key) || /^(?:Type\.Readonly\()*Type\.Optional\(/.test(parsed)
          ? `${safeKey}:${parsed}`
          : `${safeKey}:Type.Optional(${parsed})`
      })
      .filter((p) => p !== null),
    ...undeclaredRequired,
  ]

  const optParts = [
    ...typeboxRefOpt(options?.ref),
    schema.additionalProperties === false
      ? 'additionalProperties:false'
      : typeof schema.additionalProperties === 'object'
        ? `additionalProperties:${typebox(schema.additionalProperties, rootName, isTypebox, childOptions)}`
        : undefined,
    ...buildAdvancedOpts(childOptions),
    objectErrorMessageOpt(),
    ...typeboxMetaOpts(schema),
    ...typeboxDefaultOpt(schema, false, options?.definitions),
  ].filter((v) => v !== undefined)
  const opts = optParts.length > 0 ? `,{${optParts.join(',')}}` : ''
  return `Type.Object({${props.join(',')}}${opts})`
}
