import { coerceDefault } from 'schema-truth'

import type { CyclicTypeStyle } from '../adapter/index.js'
import type { Schema } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'
import { isSchema, subschemas } from './discriminator.js'
import { schemaRefToName } from './naming.js'

/**
 * Every `components.schemas` name a schema reaches through `$ref`, at any depth. Only
 * subschemas are followed: a `$ref` inside an `x-` extension, an `example` or a `default`
 * is data, which no declaration reads, so it is neither a dependency nor an edge of a cycle
 * (an `x-mapped-definition`, #214).
 */
export function collectSchemaRefs(node: unknown): readonly string[] {
  if (!isSchema(node)) return []
  const { $ref } = node
  const own =
    typeof $ref === 'string' && $ref.startsWith('#/components/schemas/')
      ? [schemaRefToName($ref)]
      : []
  return [...own, ...subschemas(node).flatMap(collectSchemaRefs)]
}

/**
 * Strongly connected components over the `$ref` graph. A component is closed
 * only after every component it reaches, so the flattened result is a
 * dependency-first declaration order; `cycles` maps each member of a recursive
 * component (a mutual cycle, or a schema that refers to itself) to its whole
 * group.
 */
export function analyzeSchemas(schemas: { readonly [k: string]: Schema }) {
  const edges = new Map(
    Object.entries(schemas).map(([name, schema]) => [
      name,
      [...new Set(collectSchemaRefs(schema))].filter((ref) => ref in schemas),
    ]),
  )
  const index = new Map<string, number>()
  const low = new Map<string, number>()
  const stack: string[] = []
  const onStack = new Set<string>()
  const components: (readonly string[])[] = []
  const connect = (name: string) => {
    index.set(name, index.size)
    low.set(name, index.size - 1)
    stack.push(name)
    onStack.add(name)
    for (const next of edges.get(name) ?? []) {
      if (!index.has(next)) connect(next)
      if (onStack.has(next)) low.set(name, Math.min(low.get(name) ?? 0, low.get(next) ?? 0))
    }
    if (low.get(name) === index.get(name)) {
      const group = stack.splice(stack.lastIndexOf(name))
      for (const member of group) onStack.delete(member)
      components.push(group)
    }
  }
  for (const name of edges.keys()) {
    if (!index.has(name)) connect(name)
  }
  const cycles = new Map(
    components
      .filter(
        (group) => group.length > 1 || (edges.get(group[0] ?? '') ?? []).includes(group[0] ?? ''),
      )
      .flatMap((group) => group.map((name) => [name, group] as const)),
  )
  return { order: components.flat(), cycles }
}

type HelperStyle = CyclicTypeStyle & { readonly defaultSide?: 'input' | 'output' }

/** Whether an `integer` of this format is read into a bigint by Zod, Valibot and Effect. */
function isBigintFormat(format: string | undefined) {
  return format === 'int64' || format === 'uint64' || format === 'bigint'
}

function makeTypeString(
  schema: Schema,
  self: { readonly name: string; readonly typeName: string },
  infer: (name: string) => string,
  readonly: boolean,
  style: HelperStyle,
): string {
  const recurse = (s: Schema) => makeTypeString(s, self, infer, readonly, style)
  const ro = readonly ? 'readonly ' : ''
  const types = schema.type === undefined ? ['object'] : [schema.type].flat()
  const nullable = schema.nullable === true || types.includes('null')
  const withNull = (base: string) =>
    nullable ? (base && base !== 'null' ? `(${base}|null)` : 'null') : base || 'unknown'
  if (schema.$ref) {
    const name = schemaRefToName(schema.$ref)
    return withNull(name === self.name ? self.typeName : infer(name))
  }
  const union = schema.oneOf ?? schema.anyOf
  if (union && union.length > 0) return withNull(`(${union.map(recurse).join('|')})`)
  if (schema.allOf && schema.allOf.length > 0) {
    return withNull(`(${schema.allOf.map(recurse).join('&')})`)
  }
  if (schema.enum && schema.enum.length > 0) {
    const values = schema.enum.map((v) => JSON.stringify(v)).join('|')
    return schema.enum.includes(null) ? values : withNull(values)
  }
  if (schema.const !== undefined) return withNull(JSON.stringify(schema.const))
  const arrayRo = readonly || style.readonlyArrays === true ? 'readonly ' : ''
  const optionalUndef = style.optionalUndefined === true ? '|undefined' : ''
  const base = types
    .filter((type) => type !== 'null')
    .map((type) => {
      if (type === 'string') return 'string'
      // A 64-bit integer is decoded to a bigint, as schema-truth's own recursive type
      // spells it; a `number` with the same format stays a number (#219).
      if (type === 'integer') {
        if (!isBigintFormat(schema.format)) return 'number'
        // The input side takes what the schema reads a bigint from (#219).
        return style.defaultSide === 'input' ? '(bigint|number|string)' : 'bigint'
      }
      if (type === 'number') return 'number'
      if (type === 'boolean') return 'boolean'
      if (type === 'array') {
        const items = schema.items
        const item = isRecord(items) ? recurse(items) : 'unknown'
        return `${arrayRo}(${item})[]`
      }
      if (type === 'object') {
        const props = Object.entries(schema.properties ?? {}).map(([key, prop]) => {
          const hasDefault =
            style.defaultSide !== undefined &&
            prop.default !== undefined &&
            coerceDefault(prop, prop.default).keep
          const required = hasDefault
            ? style.defaultSide === 'output'
            : schema.required?.includes(key) === true
          return `${ro}${JSON.stringify(key)}${required ? '' : '?'}:${recurse(prop)}${required ? '' : optionalUndef}`
        })
        // A record infers its value type. Beside named properties the validators infer
        // an unknown index and check the additional values with a runtime predicate.
        const extra = isRecord(schema.additionalProperties)
          ? [
              `${ro}[key:string]:${schema.properties === undefined ? recurse(schema.additionalProperties) : 'unknown'}`,
            ]
          : props.length === 0
            ? [`${ro}[key:string]:unknown`]
            : []
        return `{${[...props, ...extra].join(';')}}`
      }
      return 'unknown'
    })
    .join('|')
  return withNull(base)
}

/**
 * The TypeScript shape of a recursive schema, so its declaration can carry an
 * explicit `z.ZodType<XType>` / `v.GenericSchema<XType>` annotation (TS7022).
 * References to other schemas go through their inferred types. `style` is the
 * library's inferred object type (Valibot `| undefined`, Effect `readonly`
 * arrays) so the annotation type-checks under `exactOptionalPropertyTypes`.
 */
export function makeCyclicType(
  name: string,
  typeName: string,
  schema: Schema,
  infer: (name: string) => string,
  readonly: boolean,
  style: HelperStyle = {},
) {
  return `type ${typeName}=${makeTypeString(schema, { name, typeName }, infer, readonly, style)}`
}
