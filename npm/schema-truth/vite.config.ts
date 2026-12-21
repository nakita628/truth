import { defineConfig } from 'vite-plus'

export default defineConfig({
  pack: {
    entry: {
      index: './src/index.ts',
      'cli/zod': './src/zod.ts',
      'cli/valibot': './src/valibot.ts',
      'cli/effect': './src/effect.ts',
      'cli/typebox': './src/typebox.ts',
      'cli/arktype': './src/arktype.ts',
      'cli/ajv': './src/ajv.ts',
      'cli/yup': './src/yup.ts',
      zod: './src/generator/zod/index.ts',
      valibot: './src/generator/valibot/index.ts',
      effect: './src/generator/effect/index.ts',
      typebox: './src/generator/typebox/index.ts',
      arktype: './src/generator/arktype/index.ts',
      ajv: './src/generator/ajv/index.ts',
      yup: './src/generator/yup/index.ts',
    },
    format: 'esm',
    dts: true,
    outDir: 'dist',
    clean: true,
    // `bin` and `exports` point at `.js` / `.d.ts`, not tsdown's `.mjs` default.
    fixedExtension: false,
  },
  test: {
    include: ['src/**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    testTimeout: 10_000,
  },
  lint: {
    ignorePatterns: ['**/node_modules/**', '**/dist/**'],
    // Node-only package: declaring the runtime is what lets rules that resolve globals
    // (`no-undef`, `unicorn/prefer-global-this`) tell `process` apart from a typo.
    env: { node: true, es2024: true },
    // Setting `plugins` replaces oxlint's default list — restate the defaults, then add
    // import / promise / node / jsdoc.
    plugins: ['typescript', 'unicorn', 'oxc', 'import', 'promise', 'node', 'jsdoc', 'jest'],
    // The repository conventions a glob cannot express (declaration shape, predicate
    // naming, where an Effect may be run); see lint/custom.js.
    jsPlugins: ['./lint/custom.js'],
    options: {
      typeAware: true,
      typeCheck: true,
      // A rule that stops firing must have its `oxlint-disable` comment deleted with it,
      // otherwise the suppression silently outlives its reason.
      reportUnusedDisableDirectives: 'deny',
      // Nothing here is configured as a warning; this keeps a rule that defaults to
      // `warn` from slipping through `vp check` unnoticed.
      denyWarnings: true,
    },
    categories: {
      correctness: 'error',
      suspicious: 'error',
      perf: 'error',
    },
    // Strict by design: exceptions live next to the code as `oxlint-disable-next-line`
    // with a reason, never as `'off'` here. A rule that does not fit this codebase at all
    // is left out of the list entirely, with a comment where it would have gone saying
    // why.
    //
    // Rules in the correctness / suspicious / perf categories are already errors via
    // `categories` above and are not restated; this list only adds rules from the
    // pedantic / style / restriction / nursery categories, which no category enables.
    rules: {
      'custom/function-declaration': 'error',
      // Purpose: keep a step that is one short expression where it is used. A private function
      //          that returns three lines or fewer and is named in one place gives the reader a
      //          jump and nothing else, whether it is declared at the top of a module or inside
      //          another function, as a `function` or as an arrow bound to a const. A comment
      //          above it does not make it a function: what the comment says is written above
      //          the line that holds the expression.
      //          A type guard narrows only as a function, and an Effect program is a named
      //          function by `effect-gen-return`: each stays.
      // NG:      function schemaName(ref: string) { return ref.split('/').at(-1) ?? '' }
      //          const name = schemaName(schema.$ref)
      // NG:      const annotate = (base: string) => (message ? `${base}.annotate(${message})` : base)
      //          return annotate(checked)
      // OK:      const name = schema.$ref.split('/').at(-1) ?? ''
      // OK:      return message ? `${checked}.annotate(${message})` : checked
      // OK:      function isSchema(value: unknown): value is JSONSchema { return isRecord(value) }
      // OK:      function load(path: string) { return Effect.gen(function* () { ... }) }
      'custom/no-single-use-wrapper': 'error',
      // Purpose: a function that takes nothing and returns one expression built from literals,
      //          UPPER_SNAKE_CASE constants and calls on them gives the same value on every
      //          call, so it is a value: a constant, or the expression where it was called.
      //          Not reported: a function handed over as a callback; one that returns an
      //          object, an array, a `new` value or a regular expression, which gives each
      //          caller one of its own; and one that reads a parameter or a local of the
      //          function around it.
      // NG:      function integerWirePattern() { return regexSource(INTEGER_WIRE_PATTERN) }
      //          `v.regex(${integerWirePattern()})`
      // OK:      `v.regex(${regexSource(INTEGER_WIRE_PATTERN)})`
      // OK:      const STRINGBOOL = `type(${regexSource(STRINGBOOL_PATTERN)})`
      // OK:      const seen = () => new Set<object>()
      'custom/no-constant-function': 'error',
      // Purpose: a function that only calls another one with its own parameters, each in its
      //          place, is a second name for that function: call the function itself.
      //          Not reported: a call that fixes a type argument, and a function that declares
      //          a return type (a type guard included), gives a parameter a default or passes
      //          its parameters in another order. Each says something the callee does not.
      // NG:      const innerLit = (v: unknown) => valueSchema(v)
      //          schema.enum.map(innerLit)
      // OK:      schema.enum.map(valueSchema)
      // OK:      const walk = () => walkOnce<WireInput>()
      'custom/no-pass-through-function': 'error',
      // Purpose: shipped code does not throw. A generator is handed a document someone else
      //          wrote: what it cannot take as written it reads as what it can mean and
      //          generates that, and what went wrong in the CLI is an Effect failure, which the
      //          type of the program declares. An exception is a path no type declares, and a
      //          consumer would have to catch what it cannot see.
      // NG:      if (ancestors.has(value)) throw new Error('the schema refers back to itself')
      // OK:      if (written.has(value)) return {}
      // OK:      return yield* new FormatError({ message })
      'custom/no-throw': 'error',
      // Purpose: a constant table keeps the literal type of every member, so the type of a
      //          member is read off the table and nothing restates it. A table with no declared
      //          type is `as const`; a table is not declared with an index signature, which
      //          lets any string index it and `TABLE[key]` answer `constructor` for a `format`
      //          named like it. A key that comes from a document is read with `ownValue`.
      //          A declared type that names the keys (a mapped type over a union) stays.
      // NG:      const FORMAT_STRING: { readonly [format: string]: string } = { email: 'z.email()' }
      //          FORMAT_STRING[schema.format]
      // NG:      const STRIPPED_KEYS = ['constructor', 'prototype']
      // OK:      const FORMAT_STRING = { email: 'z.email()' } as const
      //          ownValue(FORMAT_STRING, schema.format)
      // OK:      const SHAPES = { items: 'schema' } as const satisfies { readonly [k: string]: Shape }
      'custom/const-table': 'error',
      'custom/type-pascal-case': 'error',
      'custom/predicate-is-name': 'error',
      'custom/no-effect-run': 'error',
      'custom/effect-promise-import': 'error',
      'custom/no-effect-fn': 'error',
      'custom/no-effect-flatmap': 'error',
      'custom/effect-gen-return': 'error',
      'custom/identifier-case': 'error',
      'custom/no-undeclared-dependency': 'error',
      'custom/exact-matcher': 'error',
      // `_enum` is the one sanctioned dangling underscore: `enum` is a reserved word, so
      // the generator that emits an enum cannot be named after what it does without it.
      'no-underscore-dangle': ['error', { allow: ['_enum'] }],

      // Escape hatches out of the type system, and the unsound types that survive `strict`.
      'typescript/no-explicit-any': 'error',
      'typescript/no-non-null-assertion': 'error',
      'typescript/no-non-null-asserted-nullish-coalescing': 'error',
      'typescript/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      'typescript/non-nullable-type-assertion-style': 'error',
      'typescript/ban-ts-comment': 'error',
      'typescript/prefer-ts-expect-error': 'error',
      'typescript/no-unsafe-function-type': 'error',
      'typescript/no-empty-object-type': 'error',
      'typescript/no-invalid-void-type': 'error',
      'typescript/no-dynamic-delete': 'error',
      'typescript/no-unsafe-argument': 'error',
      'typescript/no-unsafe-assignment': 'error',
      'typescript/no-unsafe-member-access': 'error',
      'typescript/no-unsafe-call': 'error',
      'typescript/no-unsafe-return': 'error',
      'typescript/no-deprecated': 'error',
      'typescript/no-misused-promises': 'error',
      'typescript/require-await': 'error',
      'typescript/strict-void-return': 'error',

      // Declaration style. `consistent-type-definitions: 'type'` locks in the repo-wide
      // `type X = {...}`; the default of this rule is the opposite ('interface'), so the
      // option is load-bearing, not decoration.
      'typescript/consistent-type-definitions': ['error', 'type'],
      'typescript/consistent-type-imports': 'error',
      'typescript/consistent-type-exports': 'error',
      'typescript/consistent-generic-constructors': 'error',
      'typescript/array-type': 'error',
      'typescript/method-signature-style': 'error',
      'typescript/no-inferrable-types': 'error',
      'typescript/prefer-readonly': 'error',
      'typescript/prefer-for-of': 'error',
      'typescript/prefer-find': 'error',
      'typescript/prefer-function-type': 'error',
      'typescript/prefer-includes': 'error',
      'typescript/prefer-nullish-coalescing': 'error',
      'typescript/prefer-optional-chain': 'error',
      'typescript/prefer-reduce-type-parameter': 'error',
      'typescript/prefer-string-starts-ends-with': 'error',
      'typescript/switch-exhaustiveness-check': 'error',
      'typescript/dot-notation': 'error',
      'typescript/restrict-plus-operands': 'error',
      'typescript/no-confusing-void-expression': 'error',
      'typescript/return-await': 'error',
      'typescript/use-unknown-in-catch-callback-variable': 'error',
      // ESM-only package: a `require` call would not survive the build.
      'typescript/no-require-imports': 'error',
      'typescript/no-import-type-side-effects': 'error',

      // Rejections and throws must carry an Error, or the CLI reports `[object Object]`
      // instead of an actionable message.
      'no-throw-literal': 'error',
      'typescript/only-throw-error': 'error',
      'typescript/prefer-promise-reject-errors': 'error',
      'unicorn/error-message': 'error',
      'unicorn/prefer-type-error': 'error',
      'unicorn/throw-new-error': 'error',

      // Node / ESM hygiene.
      'unicorn/prefer-node-protocol': 'error',
      'unicorn/prefer-module': 'error',
      'unicorn/prefer-global-this': 'error',
      'unicorn/require-module-specifiers': 'error',
      'unicorn/prefer-export-from': 'error',
      'unicorn/prefer-import-meta-properties': 'error',
      // `no-abusive-eslint-disable` pairs with `reportUnusedDisableDirectives` above: a
      // suppression must name the rule it silences and must still be earning its place.
      'unicorn/no-abusive-eslint-disable': 'error',
      'unicorn/no-anonymous-default-export': 'error',
      // `unicorn/import-style` is deliberately absent: it wants `node:path` as a default
      // import, and this package uses the namespace form throughout.

      // String and array work: this is what a code generator does all day.
      'prefer-template': 'error',
      'no-useless-concat': 'error',
      'no-multi-str': 'error',
      'unicorn/consistent-template-literal-escape': 'error',
      'unicorn/consistent-existence-index-check': 'error',
      'unicorn/require-array-join-separator': 'error',
      'unicorn/prefer-string-replace-all': 'error',
      'unicorn/prefer-string-slice': 'error',
      'unicorn/prefer-string-trim-start-end': 'error',
      'unicorn/prefer-at': 'error',
      'unicorn/prefer-negative-index': 'error',
      'unicorn/prefer-array-index-of': 'error',
      'unicorn/prefer-array-some': 'error',
      'unicorn/prefer-array-flat': 'error',
      'unicorn/prefer-object-from-entries': 'error',
      'unicorn/prefer-spread': 'error',
      'unicorn/prefer-native-coercion-functions': 'error',
      'unicorn/no-array-for-each': 'error',
      'unicorn/no-await-expression-member': 'error',
      'unicorn/explicit-length-check': 'error',
      'unicorn/consistent-empty-array-spread': 'error',
      'unicorn/prefer-single-call': 'error',
      'unicorn/no-useless-collection-argument': 'error',
      'unicorn/no-useless-fallback-in-spread': 'error',
      'unicorn/no-unnecessary-array-flat-depth': 'error',
      'unicorn/no-magic-array-flat-depth': 'error',
      'unicorn/no-unnecessary-slice-end': 'error',
      'unicorn/no-length-as-slice-end': 'error',
      'unicorn/no-unreadable-array-destructuring': 'error',
      'unicorn/no-immediate-mutation': 'error',

      // Regex and numbers. `require-unicode-regexp` is deliberately absent: the patterns
      // here are compiled from user-supplied JSON Schema `pattern` values and echoed back
      // into generated source, where adding a `u` flag would change what they match.
      'unicorn/prefer-regexp-test': 'error',
      'prefer-regex-literals': 'error',
      'no-div-regex': 'error',
      'no-regex-spaces': 'error',
      'unicorn/prefer-number-properties': 'error',
      'unicorn/prefer-math-min-max': 'error',
      'unicorn/prefer-math-trunc': 'error',
      'unicorn/prefer-modern-math-apis': 'error',
      'unicorn/numeric-separators-style': 'error',
      'unicorn/no-zero-fractions': 'error',
      'unicorn/escape-case': 'error',
      'unicorn/no-hex-escape': 'error',
      radix: 'error',
      'prefer-numeric-literals': 'error',
      'prefer-exponentiation-operator': 'error',
      'unicorn/no-typeof-undefined': 'error',

      // Control flow and declarations. `curly` is `multi-line` rather than `all` so the
      // guard-clause form (`if (!x) return null` on one line) stays legal, while a body
      // that wraps onto its own line must be braced.
      curly: ['error', 'multi-line'],
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'no-param-reassign': ['error', { props: true }],
      'no-console': 'error',
      // The counter in a `for(...)` head is the one place `++` reads as the idiom.
      'no-plusplus': ['error', { allowForLoopAfterthoughts: true }],
      'no-useless-return': 'error',
      'no-else-return': 'error',
      'no-lonely-if': 'error',
      'unicorn/no-lonely-if': 'error',
      'unicorn/prefer-logical-operator-over-ternary': 'error',
      'unicorn/prefer-default-parameters': 'error',
      'unicorn/no-object-as-default-parameter': 'error',
      'unicorn/no-unreadable-iife': 'error',
      'unicorn/no-useless-switch-case': 'error',
      'default-case-last': 'error',
      'default-param-last': 'error',
      'no-fallthrough': 'error',
      'no-case-declarations': 'error',
      'array-callback-return': 'error',
      'no-loop-func': 'error',
      'no-inner-declarations': 'error',
      'block-scoped-var': 'error',
      'init-declarations': 'error',
      'no-redeclare': 'error',
      'no-multi-assign': 'error',
      'no-sequences': 'error',
      'no-useless-assignment': 'error',
      'no-unreachable-loop': 'error',
      'no-return-assign': 'error',
      'no-new-func': 'error',
      // Hoisted `function` declarations are safe to reference above their definition;
      // `const` / `class` are the TDZ hazard this rule is for.
      'no-use-before-define': ['error', { functions: false }],
      'func-style': ['error', 'declaration', { allowArrowFunctions: true }],
      'arrow-body-style': 'error',
      'prefer-arrow-callback': 'error',
      'guard-for-in': 'error',
      'no-labels': 'error',
      'no-label-var': 'error',
      'no-extra-label': 'error',
      'no-lone-blocks': 'error',
      yoda: 'error',
      'no-self-compare': 'error',

      // Objects and globals.
      'object-shorthand': 'error',
      'operator-assignment': 'error',
      'prefer-object-spread': 'error',
      'prefer-object-has-own': 'error',
      'no-prototype-builtins': 'error',
      'no-object-constructor': 'error',
      'no-array-constructor': 'error',
      'no-new-wrappers': 'error',
      'unicorn/new-for-builtins': 'error',
      'prefer-rest-params': 'error',
      'no-implicit-globals': 'error',
      'no-extra-bind': 'error',
      'no-useless-computed-key': 'error',
      'symbol-description': 'error',
      'unicorn/no-useless-promise-resolve-reject': 'error',
      'unicorn/prefer-structured-clone': 'error',
      'unicorn/prefer-optional-catch-binding': 'error',
      // The rule's default name is `error`; restating it keeps a stray `e` from creeping
      // back in.
      'unicorn/catch-error-name': ['error', { name: 'error' }],

      // Code injection surfaces (`eval` itself is already `correctness`).
      'no-script-url': 'error',
      'no-bitwise': 'error',
      // `void promise` is the marker `typescript/no-floating-promises` prescribes for a
      // deliberate fire-and-forget; `void 0` stays banned.
      'no-void': ['error', { allowAsStatement: true }],
      'no-empty': 'error',
      'no-empty-function': 'error',
      'unicode-bom': 'error',
      // `capIsNew: false`: Effect Schema's constructors are capitalized functions
      // (`Schema.TemplateLiteral`, `Schema.Literals`) called without `new`. The other half
      // of the rule — `new` on a lowercase function — stays on.
      'new-cap': ['error', { capIsNew: false }],
      // A parked TODO is debt that belongs in an issue, not in the source.
      'no-warning-comments': 'error',
      // `no-template-curly-in-string` is deliberately absent: this package emits
      // TypeScript source, and a single-quoted string holding `${...}` is routinely the
      // generated template literal under test rather than a lost backtick.

      // Documentation. `@internal` and friends are modifiers, so their text belongs to
      // the description; `check-tag-names` is what catches a tag that is merely
      // misspelled.
      'jsdoc/empty-tags': 'error',
      'jsdoc/check-tag-names': 'error',

      // promise / node rules sit outside the enabled categories, so the ones that matter
      // for an async Node CLI are named explicitly.
      'promise/param-names': 'error',
      'promise/valid-params': 'error',
      'promise/spec-only': 'error',
      'promise/no-new-statics': 'error',
      'promise/no-multiple-resolved': 'error',
      'promise/no-return-wrap': 'error',
      'promise/no-return-in-finally': 'error',
      'promise/no-nesting': 'error',
      'promise/no-promise-in-callback': 'error',
      'promise/no-callback-in-promise': 'error',
      'promise/catch-or-return': 'error',
      'promise/always-return': 'error',
      'promise/prefer-catch': 'error',
      // `promise/prefer-await-to-then` is deliberately absent: it matches any `.catch()`,
      // and zod's `.catch(fallback)` — all over the generator output and its tests — is a
      // schema method, not a promise.
      'node/no-exports-assign': 'error',
      'node/no-new-require': 'error',
      'node/no-mixed-requires': 'error',
      'node/global-require': 'error',
      'node/no-path-concat': 'error',
      'node/handle-callback-err': 'error',
      'node/callback-return': 'error',

      // Module graph. `extensions` keeps relative specifiers `.js`-suffixed, which
      // NodeNext resolution requires at runtime and `tsc` does not check.
      'import/extensions': ['error', 'always', { ignorePackages: true }],
      'import/no-cycle': 'error',
      'import/no-duplicates': 'error',
      'import/no-default-export': 'error',
      'import/no-mutable-exports': 'error',
      'import/first': 'error',
      'import/export': 'error',
      'import/unambiguous': 'error',
      'import/no-commonjs': 'error',
      'import/no-named-default': 'error',
      'import/no-unassigned-import': 'error',
      'import/no-named-as-default': 'error',
      'import/no-anonymous-default-export': 'error',
      'import/consistent-type-specifier-style': 'error',
      'import/no-self-import': 'error',
      'import/no-absolute-path': 'error',
      'import/no-empty-named-blocks': 'error',

      // Naming.
      'no-shadow': 'error',
      'no-shadow-restricted-names': 'error',
      'no-delete-var': 'error',
      // `unicorn/filename-case` is deliberately absent: `sea-orm.ts`-style names would be
      // fine, but the generator directories are named after the libraries they target
      // (`typebox`, `arktype`), which is the correspondence worth keeping.
      // Adopted from nakita628/hono-takibi: the rest of its rule set that this package holds.
      'jest/valid-expect': ['error', { maxArgs: 2 }],
      'jest/no-identical-title': 'error',
      'jest/no-disabled-tests': 'error',
      'jest/no-focused-tests': 'error',
      'jest/no-duplicate-hooks': 'error',
      'jest/no-test-return-statement': 'error',
      'jest/no-standalone-expect': [
        'error',
        { additionalTestBlockFunctions: ['beforeAll', 'beforeEach', 'afterAll', 'afterEach'] },
      ],
      'jest/no-done-callback': 'error',
      'jest/no-export': 'error',
      'jest/no-alias-methods': 'error',
      'jest/prefer-to-be': 'error',
      'jest/prefer-strict-equal': 'error',
      'jest/prefer-to-have-length': 'error',
      'jest/prefer-equality-matcher': 'error',
      'jest/prefer-comparison-matcher': 'error',
      'jest/prefer-todo': 'error',
      // Equality is strict and written out; nothing is a snapshot.
      'jest/no-restricted-matchers': [
        'error',
        {
          toMatchSnapshot: 'Write the expected value out with toBe / toStrictEqual.',
          toMatchInlineSnapshot: 'Write the expected value out with toBe / toStrictEqual.',
          toThrowErrorMatchingSnapshot: 'Name the error the call throws.',
          toThrowErrorMatchingInlineSnapshot: 'Name the error the call throws.',
          toEqual: 'Use toStrictEqual: toEqual passes on undefined properties and other classes.',
        },
      ],
      'no-undef': 'error',
      // A namespace import hides which bindings a module uses. Effect is the exception: its
      // modules are imported whole by design.
      'import/no-namespace': ['error', { ignore: ['effect/*', '@effect/platform-node/*'] }],
      'import/named': 'error',
      'import/newline-after-import': 'error',
      'import/no-amd': 'error',
      'import/no-dynamic-require': 'error',
      'import/no-webpack-loader-syntax': 'error',
      'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
      // A module that imports this much is doing more than one job.
      'import/max-dependencies': ['error', { max: 13 }],
      'node/no-process-env': 'error',
      'unicorn/no-process-exit': 'error',
      'node/no-sync': 'error',
      'promise/avoid-new': 'error',
      'no-promise-executor-return': 'error',
      // Names say what they hold: one letter only for the conventional ones (`k` / `v`,
      // `a` / `b`, a type parameter).
      'id-length': [
        'error',
        {
          min: 2,
          properties: 'never',
          exceptions: [
            '_',
            'k',
            'v',
            's',
            'p',
            'n',
            'm',
            'i',
            'a',
            'b',
            'z',
            'T',
            'K',
            'A',
            'E',
            'M',
          ],
        },
      ],
      // Abbreviations that name a shape instead of a meaning.
      'id-denylist': [
        'error',
        'data',
        'tmp',
        'temp',
        'foo',
        'bar',
        'cb',
        'err',
        'e',
        'res',
        'req',
        'obj',
        'val',
        'arr',
        'str',
        'fn',
        'ret',
        'idx',
        'cnt',
        'num',
        'buf',
        'ctx',
        'elem',
        'el',
        'cur',
        'x',
        'y',
      ],
      'func-name-matching': 'error',
      // Nesting past these depths is a function waiting to be named or an early return
      // waiting to be written.
      'max-depth': ['error', 4],
      'max-nested-callbacks': ['error', 4],
      'max-classes-per-file': ['error', 2],
      // A condition is a boolean or a nullable one: `if (count)` and `if (object)` say less
      // than they look.
      'typescript/strict-boolean-expressions': [
        'error',
        { allowNullableBoolean: true, allowNullableString: true, allowNumber: false },
      ],
      'typescript/no-unnecessary-condition': 'error',
      'typescript/consistent-indexed-object-style': ['error', 'index-signature'],
      'typescript/adjacent-overload-signatures': 'error',
      'typescript/unified-signatures': 'error',
      'typescript/ban-tslint-comment': 'error',
      'typescript/no-unnecessary-qualifier': 'error',
      'typescript/no-namespace': 'error',
      'typescript/no-mixed-enums': 'error',
      'typescript/prefer-enum-initializers': 'error',
      'typescript/prefer-literal-enum-member': 'error',
      'oxc/no-const-enum': 'error',
      'typescript/parameter-properties': 'error',
      'typescript/no-empty-interface': 'error',
      'typescript/class-literal-property-style': 'error',
      'typescript/prefer-return-this-type': 'error',
      'typescript/related-getter-setter-pairs': 'error',
      'accessor-pairs': 'error',
      'grouped-accessor-pairs': 'error',
      'class-methods-use-this': 'error',
      'no-constructor-return': 'error',
      'unicorn/no-static-only-class': 'error',
      'unicorn/no-this-assignment': 'error',
      'unicorn/prefer-class-fields': 'error',
      'unicorn/custom-error-definition': 'error',
      'typescript/prefer-regexp-exec': 'error',
      'unicorn/no-console-spaces': 'error',
      'unicorn/require-number-to-fixed-digits-argument': 'error',
      'default-case': 'error',
      'unicorn/switch-case-braces': ['error', 'avoid'],
      'unicorn/switch-case-break-position': 'error',
      'unicorn/prefer-ternary': 'error',
      'unicorn/no-negation-in-equality-check': 'error',
      'logical-assignment-operators': 'error',
      'no-eq-null': 'error',
      'sort-vars': 'error',
      'vars-on-top': 'error',
      'oxc/branches-sharing-code': 'error',
      'oxc/bad-bitwise-operator': 'error',
      'no-proto': 'error',
      'no-alert': 'error',
      'unicorn/no-instanceof-array': 'error',
      'unicorn/no-new-buffer': 'error',
      'unicorn/no-unnecessary-array-splice-count': 'error',
      'unicorn/no-useless-iterator-to-array': 'error',
      'unicorn/prefer-prototype-methods': 'error',
      'unicorn/prefer-reflect-apply': 'error',
      'unicorn/prefer-date-now': 'error',
      'unicorn/consistent-date-clone': 'error',
      'unicorn/prefer-event-target': 'error',
      'unicorn/prefer-bigint-literals': 'error',
      'unicorn/text-encoding-identifier-case': 'error',
      'unicorn/explicit-timer-delay': 'error',
      'unicorn/consistent-assert': 'error',
      'unicorn/prefer-top-level-await': 'error',
      'unicorn/require-module-attributes': 'error',
      'jsdoc/check-access': 'error',
      'jsdoc/no-blank-blocks': 'error',
      'jsdoc/require-param-name': 'error',
      'jsdoc/require-param-description': 'error',
      'jsdoc/require-returns-description': 'error',
      'jsdoc/check-property-names': 'error',
      'jsdoc/implements-on-classes': 'error',
      'jsdoc/no-defaults': 'error',
      'jsdoc/require-property': 'error',
      'jsdoc/require-property-description': 'error',
      'jsdoc/require-property-name': 'error',
      'jsdoc/require-throws-description': 'error',
      'jsdoc/require-yields-description': 'error',
    },
    overrides: [
      {
        // A Vite config's contract with Vite is a default export.
        files: ['vite.config.ts'],
        rules: { 'import/no-default-export': 'off' },
      },
      {
        // The bin entries are the one place a program is run rather than returned, and
        // `NodeRuntime.runMain` is the top-level statement that does it.
        files: ['src/{zod,valibot,effect,typebox,arktype,ajv,yup}.ts'],
        rules: { 'import/no-unassigned-import': 'off' },
      },
      {
        // The convention plugin is an oxlint JS plugin: it walks an untyped ESTree and
        // its contract with oxlint is a default export.
        files: ['lint/**'],
        rules: {
          'import/no-default-export': 'off',
          'import/no-anonymous-default-export': 'off',
          'unicorn/no-anonymous-default-export': 'off',
          'typescript/no-unsafe-argument': 'off',
          'typescript/no-unsafe-assignment': 'off',
          'typescript/no-unsafe-call': 'off',
          'typescript/no-unsafe-member-access': 'off',
          'typescript/no-unsafe-return': 'off',
          // The plugin walks ESTree nodes typed `any`; there is no type for a condition to narrow.
          'typescript/strict-boolean-expressions': 'off',
          'typescript/no-unnecessary-condition': 'off',
        },
      },
      // Architecture rules for src: each directory may import only the siblings its message
      // lists. The lists are globs, not a regex, wherever one depth of `../` is all a directory
      // has: the regex engine behind this rule has no lookahead, and a pattern it cannot compile
      // is dropped without a message (nakita628/hono-takibi#587).
      {
        // Purpose: a leaf reads nothing of the project: `constants` is plain data, and `file`,
        //          `format` and `json` each do one thing to what they are handed.
        // NG:      import { isRecord } from '../guard/index.js'
        // OK:      import { format } from 'oxfmt'
        files: ['src/constants/**', 'src/file/**', 'src/format/**', 'src/json/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                { group: ['../**'], message: 'leaf module: imports nothing of the project' },
              ],
            },
          ],
        },
      },
      {
        // Purpose: `parser` reads a document and types it; what a schema means is decided above it.
        //          Its modules sit at two depths (`x-ext/`), so this one is a regex.
        // NG:      import { sanitizeSchema } from '../helper/index.js'
        // OK:      import { INPUT_EXTENSIONS } from '../constants/index.js'
        files: ['src/parser/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  regex:
                    '^(\\.\\./)+(cli|file|format|generator|guard|helper|json|options|testing|utils)(/.*)?$',
                  message: 'parser may only import constants',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: a guard answers a question about a value from the value alone.
        // NG:      import { definitionOf } from '../helper/index.js'
        // OK:      import type { JSONSchema } from '../parser/index.js'
        files: ['src/guard/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  group: ['../**', '!../constants/**', '!../parser/**'],
                  message: 'guard may only import constants, parser',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: `options` declares types, from the types of the schema and of its definitions.
        // NG:      import { zod } from '../generator/zod/schema/index.js'
        // OK:      import type { SchemaDefinitions } from '../helper/schema.js'
        files: ['src/options/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  group: ['../**', '!../helper/**', '!../parser/**'],
                  message: 'options may only import helper, parser',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: a helper serves the generators, so it reads none of them: what one generator
        //          needs of another is a helper both read.
        // NG:      import { zod } from '../generator/zod/schema/index.js'
        // OK:      import { isInt64 } from '../guard/index.js'
        files: ['src/helper/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  group: [
                    '../**',
                    '!../constants/**',
                    '!../guard/**',
                    '!../options/**',
                    '!../parser/**',
                    '!../utils/**',
                  ],
                  message: 'helper may only import constants, guard, options, parser, utils',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: the command line reads a file, hands the schema to the generator it is given
        //          and writes the result: it knows no generator, so one binary carries one.
        // NG:      import { schemaToZod } from '../generator/zod/index.js'
        // OK:      import { parseSchemaFile } from '../parser/index.js'
        files: ['src/cli/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  group: ['../**', '!../file/**', '!../format/**', '!../guard/**', '!../parser/**'],
                  message: 'cli may only import file, format, guard, parser',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: the test helpers set a directory up and tear it down, with `file` alone.
        // NG:      import { schemaToZod } from '../generator/zod/index.js'
        // OK:      import { mkdir } from '../file/index.js'
        files: ['src/testing/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                { group: ['../**', '!../file/**'], message: 'testing may only import file' },
              ],
            },
          ],
        },
      },
      {
        // Purpose: a generator turns a schema into source text. It writes no file and formats
        //          nothing, and it reads no other generator: what two of them share is a helper.
        //          Its modules sit at two depths, so these two are regexes.
        // NG:      import { fmt } from '../../format/index.js'
        // NG:      import { string } from '../../zod/schema/string.js'
        // OK:      import { zodError } from '../../../helper/index.js'
        files: ['src/generator/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  regex: '^(\\.\\./)+(cli|file|format|json|testing)(/.*)?$',
                  message:
                    'generator may only import constants, guard, helper, options, parser, utils',
                },
                {
                  regex: '^(\\.\\./)+(ajv|arktype|effect|typebox|valibot|yup|zod)(/.*)?$',
                  message: 'a generator reads no other generator: what two share is a helper',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: the emitters of a generator are read through their barrel, `schema/index.ts`,
        //          so what `schema/` offers is listed in one place. The rules of
        //          `src/generator/**` are repeated: an override replaces the rule it names.
        // NG:      import { zod } from './schema/zod.js'
        // OK:      import { type, zod } from './schema/index.js'
        files: ['src/generator/*/index.ts'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  regex: '^(\\.\\./)+(cli|file|format|json|testing)(/.*)?$',
                  message:
                    'generator may only import constants, guard, helper, options, parser, utils',
                },
                {
                  regex: '^(\\.\\./)+(ajv|arktype|effect|typebox|valibot|yup|zod)(/.*)?$',
                  message: 'a generator reads no other generator: what two share is a helper',
                },
                {
                  group: ['./schema/*', '!./schema/index.js'],
                  message: 'read an emitter through the barrel: ./schema/index.js',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: an emitter turns one node into an expression. The document generator,
        //          `../index.js`, calls the emitters and never the other way around.
        // NG:      import { schemaToZod } from '../index.js'
        // OK:      import { object } from './object.js'
        files: ['src/generator/*/schema/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  regex: '^(\\.\\./)+(cli|file|format|json|testing)(/.*)?$',
                  message:
                    'generator may only import constants, guard, helper, options, parser, utils',
                },
                {
                  regex: '^(\\.\\./)+(ajv|arktype|effect|typebox|valibot|yup|zod)(/.*)?$',
                  message: 'a generator reads no other generator: what two share is a helper',
                },
                {
                  group: ['../index.js'],
                  message: 'an emitter does not read the document generator above it',
                },
              ],
            },
          ],
        },
      },
      {
        // Purpose: the package root offers each emitter as its barrel offers it.
        // NG:      export { zod } from './generator/zod/schema/zod.js'
        // OK:      export { zod } from './generator/zod/schema/index.js'
        files: ['src/index.ts'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  group: ['./generator/*/schema/*', '!./generator/*/schema/index.js'],
                  message:
                    'read an emitter through the barrel: ./generator/<library>/schema/index.js',
                },
              ],
            },
          ],
        },
      },
      {
        files: ['src/utils/**'],
        rules: {
          // Purpose: a function of `utils` stands alone: the module imports nothing, not
          //          `constants` either, declares only exported functions, and none of them
          //          calls another. A function that needs a constant or a function is a `helper`.
          // NG:      import { DEFAULT_ROOT_NAME } from '../constants/index.js'
          // NG:      type DefaultResult = { readonly keep: boolean }
          // NG:      export function bigintDigits(value: unknown) { return integerDigits(value) }
          // OK:      export function quotedOwnKey(key: string) { return JSON.stringify(key) }
          'custom/standalone-function': 'error',
        },
      },
      {
        files: ['src/generator/*/schema/**'],
        // The tests beside the emitters keep every rule: an override that names them here
        // would turn `unicorn/consistent-function-scoping` off for them as well.
        excludeFiles: ['**/*.test.ts'],
        rules: {
          // Purpose: a module of a generator is one function, the one it exports. What the
          //          function needs, a table or a step, is written inside it: the module is
          //          read from its signature down, and nothing beside the function grows into
          //          a second one. What two modules share is a `helper`. A barrel only
          //          re-exports, so it stays as it is.
          // NG:      const FORMAT_STRING = { email: 'email()' }
          //          export function string(schema: JSONSchema) { ... }
          // NG:      function lengthChecks(schema: JSONSchema) { ... }
          //          export function string(schema: JSONSchema) { ... }
          // NG:      export function isInt64(schema: JSONSchema) { ... }
          //          export function integer(schema: JSONSchema) { ... }
          // OK:      export function string(schema: JSONSchema) {
          //            const FORMAT_STRING = { email: 'email()' }
          //            function lengthChecks() { ... }
          //            ...
          //          }
          // OK:      export * from './string.js'
          'custom/single-function-module': 'error',
          // Purpose: the other half of the same decision. This rule moves a function that
          //          captures nothing out of the function it is written in, to the module
          //          level, which `custom/single-function-module` keeps empty. What it guards
          //          against, a helper built again on every call, was measured on the built
          //          package: the 598 fixture documents take about 33 ms to generate in place
          //          of 31 ms, a few microseconds a document. A table worth building once (a
          //          `Set`, a compiled pattern) sits in a helper beside the function reading it.
          // NG:      function lit(value: unknown) { ... }
          //          export function _enum(schema: JSONSchema) { ... }
          // OK:      export function _enum(schema: JSONSchema) {
          //            function lit(value: unknown) { ... }
          //            ...
          //          }
          'unicorn/consistent-function-scoping': 'off',
        },
      },
      {
        // The one intentional cycle: a JSON Schema object holds schemas, and a schema
        // may be an object, so each generator's `object.ts` and its entry module call
        // each other. Untangling it would mean passing the entry point in as a
        // parameter through every emitter — the rule stays on everywhere else, which is
        // where an accidental cycle would appear.
        files: [
          'src/generator/*/schema/object.ts',
          'src/generator/{zod,valibot,effect,typebox,arktype,ajv,yup}/schema/{zod,valibot,effect,typebox,arktype,ajv,yup}.ts',
        ],
        rules: { 'import/no-cycle': 'off' },
      },
      {
        // Test files may cast and reach for `any` when spelling out a fixture; the
        // type-safety rules that exist only to police those casts are scoped off here,
        // nothing else is.
        files: ['**/*.test.ts'],
        plugins: ['vitest'],
        rules: {
          // Adopted from nakita628/hono-takibi.
          'typescript/strict-boolean-expressions': 'off',
          'typescript/no-unnecessary-condition': 'off',
          'node/no-sync': 'off',
          'promise/avoid-new': 'off',
          'no-promise-executor-return': 'off',
          'max-nested-callbacks': 'off',
          'id-length': 'off',
          'id-denylist': 'off',
          'vitest/consistent-each-for': 'error',
          'vitest/consistent-vitest-vi': 'error',
          'vitest/consistent-test-filename': 'error',
          'vitest/max-nested-describe': 'error',
          'vitest/no-import-node-test': 'error',
          'vitest/no-unneeded-async-expect-function': 'error',
          'vitest/prefer-called-exactly-once-with': 'error',
          'vitest/prefer-called-once': 'error',
          'vitest/prefer-mock-promise-shorthand': 'error',
          'vitest/prefer-mock-return-shorthand': 'error',
          'vitest/prefer-strict-boolean-matchers': 'error',
          'vitest/prefer-strict-equal': 'error',
          'vitest/prefer-to-be': 'error',
          'vitest/prefer-to-be-object': 'error',
          'vitest/prefer-to-contain': 'error',
          'vitest/prefer-to-have-length': 'error',
          'vitest/prefer-comparison-matcher': 'error',
          'vitest/prefer-expect-resolves': 'error',
          'vitest/prefer-todo': 'error',
          'vitest/prefer-importing-vitest-globals': 'error',
          'typescript/no-explicit-any': 'off',
          'typescript/consistent-type-assertions': 'off',
          'typescript/no-unsafe-type-assertion': 'off',
          'typescript/no-unsafe-argument': 'off',
          'typescript/no-unsafe-assignment': 'off',
          'typescript/no-unsafe-member-access': 'off',
          'typescript/no-unsafe-call': 'off',
          'typescript/no-unsafe-return': 'off',
          // `let` declared per suite and assigned in a hook is the shape of a fixture,
          // not an uninitialized binding waiting to bite.
          'init-declarations': 'off',
          // A fixture builder defined beside the cases it feeds reads better there than
          // at module scope, even when it captures nothing.
          'unicorn/consistent-function-scoping': 'off',
          // Test files sit outside tsconfig.json, so type-aware lint sees the default lib,
          // which predates `toSorted`; `.sort()` on fresh arrays stays allowed here.
          'unicorn/no-array-sort': 'off',
          // Stub callbacks (`() => {}` passed as a generator) are the point.
          'no-empty-function': 'off',
          // The architecture rules describe what `src` ships: a suite reaches for whatever
          // it asserts on, a generator from a helper's test or `testing` from anywhere.
          'no-restricted-imports': 'off',
          // A few suites still branch before `expect` when a fixture is missing a file.
          'vitest/no-conditional-expect': 'off',
          'vitest/no-identical-title': 'error',
          'vitest/valid-expect': 'error',
          'vitest/valid-title': 'error',
          'vitest/valid-describe-callback': 'error',
          // An `expect` outside a test case is never run and never reported.
          'vitest/no-standalone-expect': 'error',
          'vitest/no-test-return-statement': 'error',
          'vitest/no-test-prefixes': 'error',
          'vitest/no-duplicate-hooks': 'error',
          'vitest/prefer-hooks-on-top': 'error',
          'vitest/prefer-hooks-in-order': 'error',
          'vitest/consistent-test-it': 'error',
          'vitest/no-alias-methods': 'error',
          'vitest/prefer-equality-matcher': 'error',
          'vitest/require-to-throw-message': 'error',
          'vitest/prefer-each': 'error',
          'vitest/prefer-spy-on': 'error',
          'vitest/no-mocks-import': 'error',
          // Snapshots are a partial-match assertion by another name, so they are kept
          // small and literal where they appear at all.
          'vitest/no-interpolation-in-snapshots': 'error',
          'vitest/no-large-snapshots': 'error',
        },
      },
    ],
  }, // Style (printWidth / quotes / semicolons / import sorting) is inherited from the root
  // vite.config.ts: only the root `fmt` block reaches oxfmt in a workspace. Only the paths
  // this workspace skips are declared here.
  fmt: {
    ignorePatterns: ['**/node_modules/**', '**/dist/**'],
  },
})
