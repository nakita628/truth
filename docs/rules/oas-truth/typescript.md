# TypeScript conventions

The source of truth is `lint` in `npm/oas-truth/vite.config.ts`. What follows is what cannot
be worked around. `*.test.ts` relaxes some of it — see the testing rule.

## Functions and declarations

- A module-level function is a **`function` declaration** (`func-style`). Closures inside a
  function may be arrows. A helper that captures nothing from its enclosing function moves to
  module scope (`unicorn/consistent-function-scoping`).
- Initialize at the declaration (`init-declarations`), prefer `const`. No reassigning or writing
  through a parameter (`no-param-reassign` with `props: true`), no `++` (`no-plusplus`; use
  `+= 1`).
- An exhaustive choice over a union is a mapped-type lookup
  (`{ readonly [K in SchemaLib]: ... }`) or a `switch` that returns from every branch: a function
  must return a value on every path (`typescript/consistent-return`).

## Naming and conditions

- The custom plugin (`npm/oas-truth/lint/custom.js`) holds what a rule option cannot: a
  `type` alias is PascalCase, a boolean predicate is named `is*` / `has*` / `can*`, a binding
  is camelCase, PascalCase or UPPER_SNAKE_CASE, `src` imports only declared
  `dependencies` / `peerDependencies`, a function of `src/utils` stands alone
  (`custom/standalone-function`, see [architecture.md](./architecture.md)), shipped code does
  not throw (`custom/no-throw`), and a test asserts with `toBe` / `toStrictEqual`
  (`custom/exact-matcher`, see [testing.md](./testing.md)).
- The same plugin keeps a function from standing where an expression or a constant does:
  - `custom/no-single-use-wrapper`: a private function that returns one short expression and
    is named in one place is written where it is used. It may be a declaration or an arrow
    bound to a const, at the top of a module or inside another function. A type guard stays.
  - `custom/no-constant-function`: a function that takes nothing and returns one expression
    built from literals, UPPER_SNAKE_CASE constants and calls on them is a constant, or that
    expression where it was called. A function handed over as a callback, one that returns a
    value of the caller's own (an object, an array, `new`, a regular expression) and one that
    reads a local of the function around it each stay.
  - `custom/no-pass-through-function`: a function that only calls another one with its own
    parameters, each in its place, is that function. A call that fixes a type argument, a
    declared return type, a default and a changed order each say something the callee does
    not.
- Names say what they hold (`id-length`, `id-denylist`): one letter only for `k` / `v`,
  `a` / `b`, `s`, `i` and type parameters; no `d`, `fn`, `str`, `data`. Tests are exempt.
- A lookup table is written `as const`, with `satisfies` where its values share a type
  (`['path', 'query', 'header', 'cookie'] as const satisfies readonly Parameter['in'][]`): its
  members are literal types and the type of a member is read off the table. A table is not
  declared with an index signature (`custom/const-table`); a declared type that names the keys
  (a mapped type over a union, as `ADAPTERS` has) stays.
- A name the document supplies reads a record through `ownValue(record, name)` (from
  `schema-truth`). `record[name]` answers `constructor` and `toString` with what every object
  inherits, so a schema named like one would be found where the document holds none.
- A walk that does not depend on what it visits is generic over it: `analyzeGraph<T>` (from
  `schema-truth`, which finds the definitions on a `$ref` cycle with it) orders the `$ref`
  graph by name and a schema's own objects by identity. A type parameter is there to remove a
  second copy of a function, not to model the document.
- `noUncheckedIndexedAccess` is on: an index read may be `undefined`; check it or
  destructure. Conditions are booleans (`strict-boolean-expressions`,
  `no-unnecessary-condition`): test a nullable value against `undefined`, a length against
  `0`. A guard for input the types cannot vouch for (`isRecord(header.schema)`) is fine.

## Types

- **`type X = {...}` only — no `interface`** (`consistent-type-definitions: 'type'`).
- **No `any`**, **no `!` non-null assertion**, **no type assertions**
  (`consistent-type-assertions` with `assertionStyle: 'never'`). Narrow with a guard (`isRecord`
  in `src/utils`, or a local `is*` function). The one sanctioned place for `as` is
  `src/openapi/index.ts`, where swagger-parser's result is narrowed to `OpenAPI`.
- Every `unsafe-*` rule is an error. Take `unknown` and bring it down through a guard.
- **Return types are inferred.** Leave the annotation off and let the body say it; give a
  returned literal its narrow type with `as const` (`return { ok: true, value } as const`),
  which `assertionStyle: 'never'` allows. Annotate only where inference cannot do the job: a
  type predicate (`value is X`), a recursive function, a function whose declared type gives
  the literal it returns its contextual type, or a value that would otherwise come back as
  `any` (`(): unknown => JSON.parse(raw)`). Do not wrap a one-off expression in a helper or
  an IIFE just to annotate it.
- Type imports use `import type` (`consistent-type-imports`), in their own statement
  (`import/consistent-type-specifier-style`).
- `exactOptionalPropertyTypes` is on: an optional property is omitted, not set to `undefined`.
  Spread it in conditionally (`...(paramIn && { paramIn })`).
- `@ts-ignore` is banned; `@ts-expect-error` needs a description.

## Imports and exports

- **A relative specifier always carries its `.js` extension** (`import/extensions: always`). The
  package resolves NodeNext-style at runtime and `tsc` does not check it.
- **No default exports**, except in `vite.config.ts`, where the tool requires one.
- Respect the layering in the architecture rule; `no-restricted-imports` reports a wrong edge.
- ESM only: no `require`, no CommonJS. Node built-ins use the `node:` prefix.

## Errors and async

- **Shipped code does not throw** (`custom/no-throw`). `parseOpenAPI` folds every failure into
  `{ ok: false, error } as const`; there is no named `Result` type, the union is inferred from
  the returns.
- The code builders have nothing that can fail. A document they cannot take as written is
  read as what it can mean and generated: a schema that holds itself as an object, as
  swagger-parser's `dereference` leaves it, is written as the reference it stands for
  (`helper/cycle.ts`).
- A catch binding is named **`error`** (`unicorn/catch-error-name`).
- Promises: `await`, never `.then()` chains (`promise/prefer-await-to-then`); no floating
  promises.

## Details

- `console` is banned (`no-console`). A library reports through its return value.
- Regular expressions carry the `u` flag (`require-unicode-regexp`). Under `u` a needless escape
  (`\-` outside a class) is a syntax error, so escape only what must be.
- `replaceAll` over `replace` with a global regex; `.at(-1)` over `[length - 1]`; `> 0` on a
  length check.
- Template literals over concatenation. A `${...}` inside a single-quoted string is rejected
  (`no-template-curly-in-string`) — a real hazard when the product is emitted source.
- No leading-underscore identifiers (`no-underscore-dangle`).
- Filenames are kebab-case (`unicorn/filename-case`): `request-bodies.ts`, `ref-resolver.ts`.
- Do not hand-format. oxfmt (`pnpm fix`) owns layout and import order.

## TSDoc

- Doc comments are TSDoc. **The type lives in the signature, never in the comment.**
- No `@param` / `@returns` boilerplate. The house style is prose over a self-describing signature
  that says _why_, not what the code already shows.
- Tags are real TSDoc tags (`jsdoc/check-tag-names`) and carry a description
  (`jsdoc/empty-tags`).
