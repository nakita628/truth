export function toPascalCase(text: string) {
  return text
    .replaceAll(/[^a-zA-Z0-9]+(.)/gu, (_, letter: string) => letter.toUpperCase())
    .replace(/^(.)/u, (_, letter: string) => letter.toUpperCase())
}

/**
 * Decode percent-encoding, falling back to the raw input on malformed sequences
 * (e.g. `%ZZ`, a lone `%`) so a single bad `$ref` never throws and aborts the
 * whole generation run.
 */
export function safeDecode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Convert a name to a valid PascalCase TypeScript identifier. Mirrors
 * schema-truth's `toIdentifierPascalCase` so reference identifiers match
 * the component declaration names it emits. Non-ASCII names are encoded
 * injectively so distinct names never collide.
 */
export function toIdentifierPascalCase(name: string) {
  // Non-ASCII characters are written as `u<hex codepoint>` so they survive the split below
  // instead of collapsing every non-ASCII name to the same value. Code points are the unit
  // being encoded (`codePointAt`), not grapheme clusters.
  // oxlint-disable-next-line typescript/no-misused-spread -- code-point iteration is intended
  const encoded = [...name]
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0
      return cp > 0x7f ? `u${cp.toString(16)}` : ch
    })
    .join('')
  const parts = encoded.split(/[^a-zA-Z0-9]+/u).filter(Boolean)
  if (parts.length === 0) return 'Schema'
  const result = parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
  if (/^[0-9]/u.test(result)) {
    const prefixed = `_${result}`
    return prefixed.replace(
      /([0-9])([a-z])/u,
      (_, digit, letter: string) => `${digit}${letter.toUpperCase()}`,
    )
  }
  return result
}

/**
 * `name`, or the first of `name2`, `name3`, … not in `used`.
 */
export function claimName(name: string, used: ReadonlySet<string>, i = 2): string {
  if (!used.has(name)) return name
  return used.has(`${name}${i}`) ? claimName(name, used, i + 1) : `${name}${i}`
}

/** Lowercase the first character for a split-file name (`User` → `user`). */
export function declarationFileName(ident: string) {
  return `${ident.charAt(0).toLowerCase()}${ident.slice(1)}`
}

/**
 * Encode a property key for object-literal output: bare identifiers stay
 * unquoted, everything else is JSON-encoded so hyphenated/reserved/numeric
 * keys (e.g. `X-Request-ID`) emit as valid TypeScript.
 */
export function makeSafeKey(key: string) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/u.test(key) ? key : JSON.stringify(key)
}

/** Narrow an unknown value to a plain object (excludes arrays and null). */
export function isRecord(v: unknown): v is { readonly [k: string]: unknown } {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
}

/**
 * The strongly connected components of a graph: the walk starts from each of `nodes`, and
 * `edgesOf` gives the nodes a node leads to. A component is closed only after every component
 * it reaches, so `order` is dependency-first; `cycles` maps each member of a recursive
 * component (a mutual cycle, or a node that leads to itself) to its whole group. The walk
 * keeps its own stack of frames, so a long chain of nodes costs no call stack.
 */
export function analyzeGraph<T>(nodes: Iterable<T>, edgesOf: (node: T) => Iterable<T>) {
  const index = new Map<T, number>()
  const low = new Map<T, number>()
  const stack: T[] = []
  const onStack = new Set<T>()
  const order: T[] = []
  const cycles = new Map<T, readonly T[]>()
  const frames: { readonly node: T; readonly edges: Iterator<T>; leadsToItself: boolean }[] = []
  const open = (node: T) => {
    index.set(node, index.size)
    low.set(node, index.size - 1)
    stack.push(node)
    onStack.add(node)
    frames.push({ node, edges: edgesOf(node)[Symbol.iterator](), leadsToItself: false })
  }
  for (const root of nodes) {
    if (!index.has(root)) open(root)
    for (let frame = frames.at(-1); frame !== undefined; frame = frames.at(-1)) {
      const { node } = frame
      const edge = frame.edges.next()
      if (edge.done !== true) {
        const next = edge.value
        if (next === node) frame.leadsToItself = true
        if (!index.has(next)) open(next)
        else if (onStack.has(next)) low.set(node, Math.min(low.get(node) ?? 0, low.get(next) ?? 0))
        continue
      }
      frames.pop()
      // A node nothing under it led back past closes a component: itself and what the stack
      // holds above it.
      const group = low.get(node) === index.get(node) ? stack.splice(stack.lastIndexOf(node)) : []
      const isRecursive = group.length > 1 || frame.leadsToItself
      for (const member of group) {
        onStack.delete(member)
        order.push(member)
        if (isRecursive) cycles.set(member, group)
      }
      // What a node reaches, the node that led to it reaches too.
      const parent = frames.at(-1)
      if (parent !== undefined) {
        low.set(parent.node, Math.min(low.get(parent.node) ?? 0, low.get(node) ?? 0))
      }
    }
  }
  return { order, cycles }
}
