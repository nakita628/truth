import { isRecord } from '../utils/index.js'
import { SUBSCHEMA_KEYS, SUBSCHEMA_MAP_KEYS } from './discriminator.js'

/** A JSON Pointer token, with `~` and `/` escaped. */
function pointerToken(key: string) {
  return key.replaceAll('~', '~0').replaceAll('/', '~1')
}

/**
 * Throws when `schema` refers back to one of its own ancestors as an object, as a
 * dereferenced document can (`s.properties.self = s`): the generators would recurse
 * without end. The error names `slot` and the pointer of the back edge, and says how to
 * write the recursion instead (#244). Only the subschema keywords are followed, as
 * `mapSchema` and the generators follow them, so an annotation (`x-parent`, `example`) may
 * point anywhere; a value shared between two places is not a cycle.
 */
export function assertAcyclicSchema(schema: unknown, slot: string) {
  const ancestors = new Set<object>()
  const done = new WeakSet<object>()
  const walk = (value: unknown, pointer: string): void => {
    if (!isRecord(value) || done.has(value)) return
    if (ancestors.has(value)) {
      throw new Error(
        `${slot}: the schema refers back to itself as an object at '${pointer || '/'}'. Write the recursion as a $ref to a schema in components.schemas, or pass the bundled document that parseOpenAPI returns.`,
      )
    }
    ancestors.add(value)
    const at = (key: string) => `${pointer}/${pointerToken(key)}`
    for (const [key, child] of Object.entries(value)) {
      if (SUBSCHEMA_KEYS.has(key)) {
        if (Array.isArray(child)) {
          child.forEach((item: unknown, index) => {
            walk(item, `${at(key)}/${index}`)
          })
        } else walk(child, at(key))
      } else if (SUBSCHEMA_MAP_KEYS.has(key) && isRecord(child)) {
        for (const [name, item] of Object.entries(child))
          {walk(item, `${at(key)}/${pointerToken(name)}`)}
      }
    }
    ancestors.delete(value)
    done.add(value)
  }
  walk(schema, '')
}
