# Writing a generator

Seven generators, one directory each, all with the same module shape. Read the Zod one
first — `npm/schema-truth/src/generator/zod` is the reference implementation
and the others mirror it. Ajv is a first slice (object / string / number / integer)
that emits a reconstructed schema object plus `ajv.compile`, not a chain API. Yup is
a first slice of the same shape and falls back to `yup.mixed()` for unsupported nodes.

| Module                                                             | Role                                                                                                                                                                       |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`                                                         | `schemaTo<Lib>(schema, options)` — a whole document to a whole file: imports, `$defs` in dependency order, type exports, cycle handling                                    |
| `<lib>.ts`                                                         | `<lib>(schema, ...)` — **one schema node to one expression**. The recursion entry point; every other emitter funnels back through it                                       |
| `type.ts`                                                          | the TypeScript type declaration that accompanies a recursive schema (`_Category`): a flavour of the shared `helper/type.ts`; ArkType has none — it emits a `scope` instead |
| `object.ts` / `string.ts` / `number.ts` / `integer.ts` / `enum.ts` | per-type emitters, keyword by keyword                                                                                                                                      |

Shared code sits outside the generator directories:

- `npm/schema-truth/src/options` — `GenerateOptions` and `EmitOptions`, the
  options every `schemaTo<Lib>` accepts and threads through its emitters. They are public
  API, so they live in their own module and are imported from there, never reexported
  through `helper`.

- `npm/schema-truth/src/helper` — `cyclic`, `ref` (what a `$ref` names),
  `not` (the predicate a `not` schema refuses with), `type` (the TypeScript type beside a
  recursive schema), `wire` (what every target shares about a string-wire parameter),
  `format` (the regexes the targets check string formats with), `parameter` (a
  parameter's `style` / `explode` / `content` readers), `regex`, `meta`, `value`,
  `code-extensions`, `identifier` (naming: `toPascalCase`, `toIdentifierPascalCase`,
  `makeSafeKey`, and OpenAPI `$ref` resolution), `default` (`coerceDefault`: a `default`
  held to the schema it is written beside), `message` (the per-library error helpers
  `zodError`, `valibotError`, `effectError`), and one `<lib>-wrap.ts` per target for the
  wrapping rules that library needs.
- `npm/schema-truth/src/utils` — the functions that stand alone (`normalizeTypes`,
  `walkOnce`, `quotedOwnKey`, `integerDigits`): the module imports nothing, declares only
  exported functions, and none of them calls another (`custom/standalone-function`). A
  function that needs a constant, a type or another function is a helper.

Put anything shared by two or more generators in `helper/`, or in `utils/` when it stands
alone, not in one generator with an import reaching across.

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
- The `import/no-cycle` exception for `object.ts` ↔ `<lib>.ts` is deliberate (an object
  holds schemas, a schema may be an object). Do not add new cycles; do not "fix" that one.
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
