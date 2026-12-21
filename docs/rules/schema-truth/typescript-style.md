# TypeScript conventions

`npm/schema-truth/vite.config.ts` is the enforced spec — oxlint runs type-aware
with `denyWarnings`, so anything below is a build failure, not a preference. Run
`vp check --fix` before handing work back. What follows is only what a linter message
alone will not tell you.

## Repo-specific rules (custom oxlint plugin, `npm/schema-truth/lint/custom.js`)

- **`function name(...) {...}` declarations**, not `const name = () => {...}`. An arrow
  bound to a `const` is allowed only when the `const` carries a contextual type
  annotation.
- **Predicates are named `is…` / `has…` / `can…`** — a function returning `boolean` reads
  as the question it asks.
- **Types are PascalCase, and declared with `type`, never `interface`.**
- **Effect is returned, not run.** No `Effect.run*` outside the bin entries and test
  helpers that are exempted by path. No `Effect.fn` and no `Effect.flatMap`: write
  `Effect.gen(function* () { ... })` with `yield*` steps and early-return guards.
- **An `Effect.gen` is the return value of a `function`** (`custom/effect-gen-return`):
  `function name(input) { return Effect.gen(function* () { ... }) }`, optionally followed by
  `.pipe(...)`. Not a curried arrow, not an inline argument.
- **A test states the whole value it expects** (`custom/exact-matcher`): `toBe` /
  `toStrictEqual`, not `toContain`, `toMatch` or `expect.any(...)`. See [tests.md](./tests.md).
- **Bindings are camelCase, PascalCase or UPPER_SNAKE_CASE** (`custom/identifier-case`).
- **`src` imports only what `package.json` declares** as a `dependency` or
  `peerDependency` (`custom/no-undeclared-dependency`); a `devDependency` there fails at the
  consumer's first import.
- **A function of `utils` stands alone** (`custom/standalone-function`): `src/utils` imports
  nothing, declares only exported functions, and none of them calls another. The moment a
  function needs a constant, a type or another function, it moves to `helper/`.
- **A module of a generator's `schema/` is one function** (`custom/single-function-module`):
  every module of `generator/<lib>/schema/` declares the function it exports and nothing else
  at module level. See [generators.md](./generators.md).
  `unicorn/consistent-function-scoping` is off for those modules, since it would move every
  step back out.
- **No wrapper around one expression** (`custom/no-single-use-wrapper`): a private function
  that returns one short expression and is named in one place is written where it is used.
  It may be a declaration or an arrow bound to a const, at the top of a module or inside
  another function. A type guard and an Effect program each stay a function.
- **No function for a constant** (`custom/no-constant-function`): a function that takes
  nothing and returns one expression built from literals, UPPER_SNAKE_CASE constants and
  calls on them is a constant (`STRINGBOOL_PATTERN_TEXT`), or that expression where it was
  called (`regexSource(INTEGER_WIRE_PATTERN)`). A function handed over as a callback, one
  that returns a value of the caller's own (an object, an array, `new`, a regular
  expression) and one that reads a local of the function around it each stay.
- **No second name for a function** (`custom/no-pass-through-function`): a function that
  only calls another one with its own parameters, each in its place, is that function. A
  call that fixes a type argument, a declared return type, a default and a changed order
  each say something the callee does not.

## Where a module may import from

Dependencies run one way. The `no-restricted-imports` overrides in
`npm/schema-truth/vite.config.ts` are the map, each with a message that says what the
directory may import:

```text
constants  utils  file  format  json     (leaves: nothing of the project)
parser     -> constants
guard      -> constants, parser
options    -> helper, parser             (types)
helper     -> constants, guard, options, parser, utils
generator  -> constants, guard, helper, options, parser, utils
cli        -> file, format, guard, parser
testing    -> file
```

Inside `generator/`, three more hold: a generator imports no other generator, `index.ts` and
the package root read an emitter through the barrel `schema/index.js`, and an emitter never
imports the document generator above it (`../index.js`). A new edge is a change to that map
and its override first, and to the code second; a new `src/` directory gets its override and
a line here. Tests are exempt: a suite reaches for whatever it asserts on.

## Everything else worth knowing before you write

- **Effect is imported by module** — `import * as Effect from 'effect/Effect'`, never the
  `'effect'` barrel: the CLI pays for every module it loads at start-up, and the barrel
  loads all of them. The same goes for `@effect/platform-node/NodeServices` and friends.
- **Relative imports keep the `.js` extension** (`./string.js`) — NodeNext resolution
  needs it at runtime and `tsc` will not tell you.
- **No default exports**, and no `require`. ESM only, `node:` protocol for built-in modules.
- **Names say what they hold** (`id-length`, `id-denylist`): one letter only for the
  conventional ones (`k` / `v`, `a` / `b`, `s`, `i`, a type parameter), and no `data`,
  `arr`, `fn`, `str`, `val`, `x` and the like. Tests are exempt.
- **A lookup table is written `as const`** (`custom/const-table`), with `satisfies` where
  its values share a type. Its members are literal types, and it has no index signature, so a
  keyword read from the document does not index it: `FORMAT_STRING[schema.format]` does not
  compile. The rule reports a table with no declared type that is not `as const`, and a table
  declared with an index signature or `Record<string, …>`. Read it with
  `ownValue(table, key)` from `utils`, which answers `undefined` for a name the table does
  not hold as its own. `table[key]` answers `constructor` and `toString` with what every
  object inherits, and a `format` named like one would generate that member's text. The same
  read serves a record of the document (`$defs`, `properties`) under a name it supplies.
- **`noUncheckedIndexedAccess` is on**: `record[key]` and `list[0]` may be `undefined`, so
  check before use (`list.length === 1 && list[0] !== undefined ? list[0] : ...`) or
  destructure (`const [first] = list`).
- **Conditions are booleans** (`strict-boolean-expressions`, `no-unnecessary-condition`):
  compare a number (`list.length > 0`) instead of testing it. The document is parsed JSON
  that nothing checks against `JSONSchema`, so a `null` can sit where the type says a schema;
  a check for it stays, with an `oxlint-disable-next-line` saying so.
- **No escape hatches**: no `any`, no non-null assertion, and `assertionStyle: 'never'` —
  `x as Y` does not compile here. Narrow with a type guard instead.
- **Return types are inferred.** Leave the annotation off and let the body say it; give a
  returned literal its narrow type with `as const` (`return { kind: 'lazy', name } as const`),
  which `assertionStyle: 'never'` allows. Annotate only where inference cannot do the job: a
  type predicate (`value is X`), a recursive function, a function whose declared type gives
  the literal it returns its contextual type, or a value that would otherwise come back as
  `any` (`(): unknown => JSON.parse(raw)`). Do not wrap a one-off expression in a helper or
  an IIFE just to annotate it.
- **Failures land in the error channel, and nothing throws** (`custom/no-throw`). `fmt`,
  `parseJson` and `parseSchemaFile` are Effects. There is no `{ ok }` Result type. A
  generator has no failure: a keyword it cannot express is a no-op, and a value it cannot
  take as written is read as what it can mean. Name a catch binding `error`.
- **No `console`** in the package (the CLI reports through its own path); `fixtures/` and
  `apps/` are separate workspaces and not bound by this config.
- **Suppressions live at the call site** as `oxlint-disable-next-line <rule>` with a
  reason comment — never as `'off'` in the config, and never as a bare disable. Unused
  disable directives are errors, so delete one the moment it stops applying.
- The config's comments explain _why_ a rule is on or deliberately absent. If a rule
  fights you, read that comment before proposing a change to it.
