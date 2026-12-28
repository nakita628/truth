# Writing a generator

Seven generators, one directory each, all with the same module shape. Read the Zod one
first — `npm/schema-truth/src/generator/zod` is the reference implementation
and the others mirror it. Ajv is a first slice (object / string / number / integer)
that emits a reconstructed schema object plus `ajv.compile`, not a chain API. Yup is
a first slice of the same shape and falls back to `yup.mixed()` for unsupported nodes.

| Module                                                                    | Role                                                                                                                                                                       |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`                                                                | `schemaTo<Lib>(schema, options)` — a whole document to a whole file: comments, the import line, `$defs` in dependency order, the root, the type export; cycle handling     |
| `schema/index.ts`                                                         | the barrel of the emitters below: `index.ts` and the package root read an emitter through it, never from its module                                                        |
| `schema/<lib>.ts`                                                         | `<lib>(schema, ...)` — **one schema node to one expression**. The recursion entry point; every other emitter funnels back through it                                       |
| `schema/type.ts`                                                          | the TypeScript type declaration that accompanies a recursive schema (`_Category`): a flavour of the shared `helper/type.ts`; ArkType has none — it emits a `scope` instead |
| `schema/object.ts` / `string.ts` / `number.ts` / `integer.ts` / `enum.ts` | per-type emitters, keyword by keyword                                                                                                                                      |

**One module, one function** (`custom/single-function-module`): every module of `schema/`
declares the function it exports and nothing beside it. A table or a step the function needs
is written inside it, so the module reads from its signature down; a parameter a step would
only be handed the function's own argument for is read from the closure instead.
What two modules of a generator share is a function of `helper/<lib>.ts`, and a second
exported function is a module of its own. A step that neither reads the function's arguments
nor calls an emitter is a helper as well when it holds a table worth building once (a `Set`,
a compiled pattern): what is written inside an emitter is built again for every node.

Shared code sits outside the generator directories:

- `npm/schema-truth/src/options` — `GenerateOptions` and `EmitOptions`, the
  options every `schemaTo<Lib>` accepts and threads through its emitters, and TypeBox's own
  beside them (`TypeboxGenerateOptions`, `TypeboxOptions`: a host `ref`). They are public
  API, so they live in their own module and are imported from there, never reexported
  through `helper`.

- `npm/schema-truth/src/helper` — `cyclic`, `ref` (what a `$ref` names), `definition-ref`
  (`definitionRef`: the definition a `$ref` names, its name decoded; every helper that looks a
  definition up reads the name through it),
  `not` (the predicate a `not` schema refuses with), `type` (the TypeScript type beside a
  recursive schema), `wire` (what every target shares about a string-wire parameter),
  `format` (the regexes the targets check string formats with), `parameter` (a
  parameter's `style` / `explode` / `content` readers), `regex`, `meta`, `value`,
  `code-extensions`, `identifier` (naming: `toPascalCase`, `toIdentifierPascalCase`,
  `makeSafeKey`, and OpenAPI `$ref` resolution), `default` (`coerceDefault`: a `default`
  held to the schema it is written beside), `message` (the per-library error helpers
  `zodError`, `valibotError`, `effectError`), and two modules per target: `<lib>-wrap.ts`
  for the wrapping rules that library needs, and `<lib>.ts` for what the emitters of that
  library share (`zodInt64Input`, `valibotNumberActions`, `fixedWidthBounds`,
  `objectGuardMember`).
- `npm/schema-truth/src/utils` — the functions that stand alone (`normalizeTypes`,
  `walkOnce`, `quotedOwnKey`, `integerDigits`, `safeDecode`, `analyzeGraph`): the module
  imports nothing, declares only exported functions, and none of them calls another
  (`custom/standalone-function`). A function that needs a constant, a type or another
  function is a helper.

Put anything shared by two or more generators in `helper/`, or in `utils/` when it stands
alone, not in one generator with an import reaching across: a generator imports no other
generator, and the `no-restricted-imports` overrides hold it to that — see
[typescript-style.md](./typescript-style.md#where-a-module-may-import-from).

## Rules

- **Emit strings; evaluate nothing.** A generator returns TypeScript source and never
  imports the library it targets. (`effect` is a runtime dependency of the package only
  because the CLI is built on Effect's CLI — not for schema generation.)
- **Idiom over uniformity.** Emit what a competent user of that library would have
  written, not a mechanical translation of the Zod output. That is the whole premise of
  the tool.
- **Formatting is not your job.** Output goes through `fmt` (oxfmt); do not hand-align,
  hand-wrap, or add cosmetic whitespace to emitted source.
- **Output must be deterministic** — same input, same bytes. Never iterate an object in
  a way whose order depends on anything but the document; the fixtures compare exact
  bytes.
- **Cover every target.** Adding support for a keyword or extension in one generator
  means either implementing it in the others or making it a documented no-op there.
  A target with no equivalent is a silent no-op, never a thrown error.
- **Never break a message slot.** A keyword that accepts `x-<keyword>-message` must keep
  honouring it — see [vendor-extensions.md](./vendor-extensions.md).
- **A library has one document function.** `schemaTo<Lib>` writes the whole file, in
  `index.ts`, and returns it as text, in one order: the comment lines, the import line, what
  the root reads (recursive types, definitions, a scope), the root's `export const`, the type
  export. Each generator assembles its own file: nothing shared joins the five, and no second
  function hands the same file over in pieces. oas-truth reads that order, so keep it: what
  is above the import line is a comment, what is below it is declared, and a file that
  declares the root alone is the root's expression.
- **A `$ref` writes a name as a JSON Pointer token, and every reader decodes it.**
  `#/$defs/My%20Pet` names the definition `My Pet`, and `#/$defs/pets~1dog` names `pets/dog`
  (RFC 6901 §6 and §4). A helper that writes a `$ref` encodes the name with
  `encodePointerToken` (`helper/pointer`), and whatever cuts a name out of one reads it through
  `decodePointerToken`, or through `definitionRef` to look the definition up. A reader that
  skips it names `My20Pet` or `Pets1dog`, which nothing declares. A sequence that is no
  encoding (`100%`) is read as it is written: nothing throws.
- **A string of the input goes into the code through `JSON.stringify`**, never between quotes
  the template writes. A quote, a line break or a backslash at the end closes such a literal
  early, and the rest of the string is read as code (#827). ArkType's string DSL has quotes of
  its own, so a string that breaks them is written outside it (`type.unit`,
  `type.enumerated`). A pattern goes through `regexLiteral`, and a value that names a part of
  the library's API (`x-normalize`, `x-uuidVersion`) is held to a closed list in
  `helper/sanitize.ts`.
- **A definition is declared as the `const` its document's plan gives it.** Where the root or
  another definition has the name already, `planDocument` writes `Schema` after it once more
  (`OrderSchemaSchema`), never a number, and the emit options carry the result as
  `constNames`. Whatever writes a reference reads it there, through `refTarget` or
  `schemaConstNamer(options?.openapi, options?.constNames)`, and options rebuilt for a nested
  schema hand it on. A reader that spells the name itself names the root instead (#717).
- **The import line is written where the file is assembled**, in `index.ts`, and names only
  what the code reads (`Codec`, `scope`, `SchemaGetter`, `addFormats`): `noUnusedLocals`
  fails a generated module on an import nothing reads.
- The `import/no-cycle` exception for `schema/object.ts` ↔ `schema/<lib>.ts` is deliberate
  (an object holds schemas, a schema may be an object). Do not add new cycles; do not "fix"
  that one.
- Every emitted API must exist in the pinned target version — see
  [target-libraries.md](./target-libraries.md).

## The loop for a generator change

```bash
vp run schema-truth#test      # unit tests for the emitters you touched
vp run schema-truth#build     # fixtures import the built dist
vp run @fixtures/zod#generate      # ...and the other targets you touched
vp run -r typecheck                # generated code vs. the real libraries
vp test                            # fixture golden assertions
vp run -r check                    # fmt + lint + tsc
```

Then read the `fixtures/*/*/output.ts` diff. An unexpected line there is a bug, even when
every test is green.
