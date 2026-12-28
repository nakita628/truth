# Layering

Dependencies run **one way**. The order is enforced by the `no-restricted-imports` overrides in
`npm/oas-truth/vite.config.ts`, each carrying a message that says what the directory may
import. The comment above `overrides` is the map:

```text
layer 0  utils  openapi         (leaves: nothing internal)
layer 1  adapter   -> openapi
layer 2  helper    -> adapter, openapi, utils
layer 3  generator -> adapter, helper, openapi, utils
         index.ts  -> the public barrel, re-exports from every layer
```

Wanting to reach an upper layer means the design is wrong — pass the value in as an argument, or
move the shared code down a layer. A new edge is a change to that map and its override first,
and to the code second. A new `src/` directory gets its override and a line in the map.

`utils` is held to more than a leaf is (`custom/standalone-function`): it imports nothing at
all, declares only exported functions, and none of them calls another. A function that needs a
type, a constant or another function is a `helper`.

## Responsibilities

| Directory               | Owns                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Never does                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `openapi/`              | the OpenAPI model types (`OpenAPI`, `Components`, `Schema`, ...) and `parseOpenAPI` (OpenAPI through swagger-parser's `bundle`, TypeSpec through `@typespec/compiler` then `bundle`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | generate code                           |
| `utils/`                | the functions that stand alone (`toPascalCase`, `claimName`, `declarationFileName`, `isRecord`): no import, and none calls another                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | know about a validator library          |
| `adapter/`              | `ComponentAdapter` and `makeAdapter(lib)`: one adapter per validator library over schema-truth                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | know about a component kind             |
| `helper/`               | `valueToCode` (a value as source, `$ref` → schema variable) and `makeSchemaReplacements` (inline schemas → validator expressions), the names of a kind's declarations (`schemaRefToName`, `makeSchemaIdentifiers`, `naming.ts`), the discriminator value pins every schema shares (`discriminator.ts`), a recursion the document holds as an object written as the reference it stands for (`acyclicSchemas`, `acyclicSchema`, `cycle.ts`), a pointer into a component (`#/components/schemas/Envelope/properties/Pet`) read as the part it points at, with the `$defs` and `definitions` a schema carries left out, which every builder reads `components.schemas` and an inline schema through (`readSchemas`, `readSchema`, `discriminator.ts`), a schema as a request or a response reads it, without a required property marked `readOnly` or `writeOnly` (`directionSchema`, and the form it gives a component, `directionSchemas`, `direction.ts`), and `resolveRequestBody` / `resolveParameter` / `resolveResponse` (a request body, a parameter or a response through its references to the object it names, `reference.ts`) | emit a whole component                  |
| `generator/components/` | one `make<Kind>Code(components, ...)` per Components Object key: pure data in, source string out                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | touch the filesystem, format the output |

## What the code builders return

- A `make<Kind>Code` function returns `''` when its component kind is missing or empty, and
  otherwise the adapter's import line, a empty line, then `export const <Name><Suffix>=<expr>`
  declarations. Names come from schema-truth's `toIdentifierPascalCase`, the function it names
  its own declarations with, so they match what it emits for `components.schemas`
  (`UserSchema`). Two keys of one kind that read as one
  identifier are kept apart by `makeSchemaIdentifiers` over that kind's keys (`id` → `Id`, `Id` →
  `Id2`); every kind goes through `entriesWithIdentifiers` for it.
- An adapter takes a schema from schema-truth's `schemaTo<Lib>`, the one function a library
  has, and reads the file it writes: the comment lines are what is above the import line, and
  the code is what is below it. A file that declares the root alone is the root's expression
  (what follows `export const <Name> =`); one that declares more, as the `$defs` document of a
  cycle does, is all of it. The import line is the adapter's own (`renderImport`), since it
  serves a whole file: it names what that file's code reads.
- The output is **not formatted**: `=` without spaces, `;` between declarations. Formatting is the
  consumer's job; do not add a formatter here.
- A `$ref` to `#/components/schemas/*` becomes the schema variable name, never an inline copy, so
  cyclic schemas stay references. A component that a request or a response reads otherwise is
  declared for that direction too (`PetRequestSchema`, `PetResponseSchema`), and a slot of the
  direction names that declaration.
- Every adapter passes `unsafeCodeExtensions: true` to each `schemaTo*` call it makes, so
  schema-truth's code extensions are read, unless the host's
  `makeAdapter(lib, { unsafeCodeExtensions: false })` turns them off for every schema the adapter
  emits. It drops the `// @generated-with-unsafe-code-extensions` marker schema-truth writes for
  them. oas-truth reads no extension of its own: what each one means is schema-truth's.
- `wrapSchema` on the adapter is the host's hook for every `schema:` slot. oas-truth never wraps
  on its own; that keeps it framework-agnostic.

## Public API

What users can import is exactly what `src/index.ts` re-exports, built to `dist/index.js` /
`dist/index.d.ts` (the single `.` subpath of `exports` in `npm/oas-truth/package.json`).

- Adding an export is adding it to `src/index.ts`, with a case in `src/index.test.ts` that
  imports it through the barrel.
- Removing or renaming an export, changing a signature, or changing the code a builder emits is a
  breaking change for every consumer. Do not introduce one on your own initiative — say what it
  would take and ask.
- `@apidevtools/swagger-parser`, `@typespec/compiler` and `@typespec/openapi3` are peer
  dependencies: the consumer installs them. `schema-truth` is the one runtime dependency.
