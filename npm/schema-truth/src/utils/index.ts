/**
 * Encode non-ASCII characters as `u<hex codepoint>` so they survive identifier
 * normalization instead of being stripped (which collapses every non-ASCII name
 * to the same `Schema`, producing duplicate declarations). Pure-ASCII input is
 * returned unchanged, so identifier generation stays byte-for-byte identical for
 * the overwhelming majority of specs.
 *
 * @example
 * ```ts
 * encodeNonAscii('User')          // 'User'
 * encodeNonAscii('日本語')         // 'u65e5u672cu8a9e'
 * ```
 */
export function encodeNonAscii(name: string) {
  // Iterating by code point is the point here: splitting a surrogate pair would encode
  // one character as two escapes.
  // oxlint-disable-next-line typescript/no-misused-spread -- code-point iteration is intended
  return [...name]
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0
      return cp > 0x7f ? `u${cp.toString(16)}` : ch
    })
    .join('')
}

/**
 * `value` with its percent-encoding decoded, and `value` as it is written when a sequence of
 * it is malformed (`%ZZ`, a lone `%`): a `$ref` written badly names what it spells, and does
 * not stop the generation.
 */
export function safeDecode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function normalizeTypes(types?: string | readonly string[]) {
  if (types === undefined) return []
  if (typeof types === 'string') return [types]
  return [...types]
}

/**
 * What a walk over a schema remembers, so a node reached many times is read once (#440): a
 * chain of definitions that each name the next twice otherwise doubles the work at every
 * level. A result is kept by the node it was read from and by `key` (the value read
 * against it, or whatever else the result depends on). `cut` marks a reference a cycle
 * ended at: a result read while one was cut depends on the path that led there, and is
 * not kept.
 */
export function walkOnce<Result>() {
  const results = new Map<object, Map<unknown, { readonly result: Result }>>()
  const state = { cuts: 0 }
  return {
    cut() {
      state.cuts += 1
    },
    read(node: object, key: unknown, compute: () => Result) {
      const known = results.get(node)?.get(key)
      if (known !== undefined) return known.result
      const before = state.cuts
      const result = compute()
      if (state.cuts === before) {
        const byKey = results.get(node) ?? new Map<unknown, { readonly result: Result }>()
        byKey.set(key, { result })
        results.set(node, byKey)
      }
      return result
    },
  }
}

/** Whether `key` matches a `patternProperties` pattern; a pattern RegExp cannot read matches none. */
export function isPatternMatch(pattern: string, key: string) {
  // As the emitted validators build it: with the `u` flag when the pattern compiles with it,
  // without it otherwise (`^x\-`).
  for (const flags of ['u', '']) {
    try {
      return new RegExp(pattern, flags).test(key)
    } catch {
      // Try the next flags.
    }
  }
  return false
}

/**
 * The `message` annotation value for Effect Schema v4: a string literal.
 *
 * @example
 * ```ts
 * effectMessage('Required') // '"Required"'
 * ```
 */
export function effectMessage(message: string) {
  return JSON.stringify(message)
}

/** A quoted key in an object literal in value position, `__proto__` computed (`makeOwnKey`). */
export function quotedOwnKey(key: string) {
  return key === '__proto__' ? '["__proto__"]' : JSON.stringify(key)
}

/**
 * Text that spells an integer, as its digits (`-?\d+`): the text may be padded, carry a
 * leading `+` and end in an integral `.0` (#403). `undefined` for anything else.
 */
export function integerDigits(value: unknown) {
  if (typeof value !== 'string') return undefined
  const match = /^([+-]?)(\d+)(?:\.0+)?$/u.exec(value.trim())
  if (match === null) return undefined
  return `${match[1] === '-' ? '-' : ''}${match[2] ?? ''}`
}

/**
 * Whether `value` is digit text, `-?\d+`: the spelling `bigintDigits` reads. It need not
 * be canonical (`"07"`, `"-0"`) or past 2^53 (`"7"`), which the callers check.
 */
export function isBigintDigits(value: unknown): value is string {
  return typeof value === 'string' && /^-?\d+$/u.test(value)
}

/**
 * What `table` holds under `key` as a member of its own, and `undefined` for any other key.
 * A key read from a document may name a member every object inherits (`constructor`,
 * `toString`), which `table[key]` hands back as if the table held it. A table written
 * `as const` has no index signature, so the compiler refuses that read and this is the one
 * left.
 */
export function ownValue<T extends object>(table: T, key: PropertyKey) {
  const isOwn = (candidate: PropertyKey): candidate is keyof T => Object.hasOwn(table, candidate)
  return isOwn(key) ? table[key] : undefined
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
