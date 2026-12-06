/** A JSON Pointer token, with `~` and `/` escaped. */
function pointerToken(key: string) {
  return key.replaceAll('~', '~0').replaceAll('/', '~1')
}

/**
 * Throws when `schema` refers back to one of its own ancestors as an object, as a
 * dereferenced document can (`s.properties.self = s`): the generators would recurse
 * without end. The error names `slot` and the pointer of the back edge, and says how to
 * write the recursion instead (#244). A value shared between two places is not a cycle.
 */
export function assertAcyclicSchema(schema: unknown, slot: string) {
  const ancestors = new Set<object>()
  const done = new WeakSet<object>()
  const walk = (value: unknown, pointer: string): void => {
    if (typeof value !== 'object' || value === null || done.has(value)) return
    if (ancestors.has(value)) {
      throw new Error(
        `${slot}: the schema refers back to itself as an object at '${pointer || '/'}'. Write the recursion as a $ref to a schema in components.schemas, or pass the bundled document that parseOpenAPI returns.`,
      )
    }
    ancestors.add(value)
    for (const [key, child] of Object.entries(value)) {
      walk(child, `${pointer}/${pointerToken(key)}`)
    }
    ancestors.delete(value)
    done.add(value)
  }
  walk(schema, '')
}
