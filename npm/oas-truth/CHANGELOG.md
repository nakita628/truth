# oas-truth

## 0.33.0

### Minor Changes

- [#879](https://github.com/nakita628/truth/pull/879) [`a7c83a5`](https://github.com/nakita628/truth/commit/a7c83a5ee24e17b99bdd27120561c21f2605f062) Thanks [@nakita628](https://github.com/nakita628)! - Type the input of a parameter read with a JSON `contentType` as the value of its schema instead of `unknown`, in Zod, Valibot, ArkType and Effect, so a contract client types the parameter (`{ q?: string }`) and its transport sends the value as JSON text. What the schema accepts does not change. A Zod schema on a `$ref` cycle and an ArkType schema written in a `scope` keep `unknown`.

### Patch Changes

- Updated dependencies [[`a7c83a5`](https://github.com/nakita628/truth/commit/a7c83a5ee24e17b99bdd27120561c21f2605f062)]:
  - schema-truth@0.32.0

## 0.32.1

### Patch Changes

- [#874](https://github.com/nakita628/truth/pull/874) [`c22106f`](https://github.com/nakita628/truth/commit/c22106f633cd1c5b5ac03f53d5b99378ef16ac00) Thanks [@nakita628](https://github.com/nakita628)! - A parameter read with a JSON `contentType` now reports text that is not JSON as an issue (Zod, Valibot, ArkType and Effect) instead of checking the raw text, so a schema that takes strings no longer lets malformed text through.
- Updated dependencies [[`c22106f`](https://github.com/nakita628/truth/commit/c22106f633cd1c5b5ac03f53d5b99378ef16ac00)]:
  - schema-truth@0.31.4

## 0.32.0

### Minor Changes

- [#860](https://github.com/nakita628/truth/pull/860) [`d9825fd`](https://github.com/nakita628/truth/commit/d9825fd1bdb6a64f9c609c0a481483c3dc3e461d) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** given the document's `components`, a schema's type no longer takes the name of the constant a parameter, a header or a media type is declared as. The schema `UserParamsSchema` exported its type as `UserParamsSchema`, the constant of the parameter `User`, so a host that re-exported the two modules together got TS2308. The type is now `UserParamsSchemaType`, and likewise `FooHeaderSchemaType` beside the header `Foo` and `JsonMediaTypeSchemaType` beside the media type `Json`. A schema key that spells one of those constants without its `Schema` (`UserParams`) still declares the same constant as that parameter, header or media type: the README says to name one of the two otherwise, since a reference to either is named from its key.

## 0.31.0

### Minor Changes

- [#859](https://github.com/nakita628/truth/pull/859) [`f913525`](https://github.com/nakita628/truth/commit/f9135255e7098e633f0ad4f29efba0c55b408175) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** a type named after a global type of the web platform has `Type` after it, as one named after an ECMAScript global does since [#846](https://github.com/nakita628/truth/issues/846). These are the 71 names that both TypeScript's DOM library and Node.js's declarations (`@types/node`) declare, such as `Request`, `Response`, `Headers`, `File`, `Blob`, `URL`, `Event`, `AbortSignal`, `ReadableStream` and `TextEncoder`, and they are exported as `WEB_GLOBAL_TYPE_NAMES`. A schema or component named `Response` exports `ResponseType`, so code a host keeps beside the schemas, such as a request handler, reads the global `Response`. Browser-only DOM types (`Document`, `Element`, `Node`, `Location`, …) keep their names.

### Patch Changes

- Updated dependencies [[`f913525`](https://github.com/nakita628/truth/commit/f9135255e7098e633f0ad4f29efba0c55b408175)]:
  - schema-truth@0.31.0

## 0.30.1

### Patch Changes

- Updated dependencies [[`92c146d`](https://github.com/nakita628/truth/commit/92c146dc8668fb80bad19b9eb2d93d33a9afeb23)]:
  - schema-truth@0.30.0

## 0.30.0

### Minor Changes

- [#855](https://github.com/nakita628/truth/pull/855) [`8c7d8e7`](https://github.com/nakita628/truth/commit/8c7d8e7861135e108761ff3fdf8d11b31a2fb34e) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** the type exported beside a component schema keeps apart from the constants of the other kinds that are values: a response, a request body, an example, a link, a callback, a path item and a security scheme. A schema `ErrorResponse` beside the response `Error`, which is declared as `ErrorResponse`, exports `ErrorResponseType`. A host that writes each kind to a module of its own and re-exports them together no longer gets TS2308 for that name. `makeSchemasCode` reads the components it is given, and `makeSchemaDeclarations` reads them from its new `components` option.

## 0.29.0

### Minor Changes

- [#850](https://github.com/nakita628/truth/pull/850) [`5666672`](https://github.com/nakita628/truth/commit/56666726bf5ac250ebde4a692b4a91b4216deae6) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** a type named after a global type of TypeScript's ECMAScript library (`Record`, `Error`, `Date`, `Object`, …) has `Type` after it (`RecordType`), so it no longer hides the global type in its module. The Valibot code for a key check reads `Record<string,unknown>`, and a schema or component named `Record` gave a module that did not compile. This applies to the type a schema-truth document exports for its root and declares for a recursive definition, and to the type oas-truth exports beside a component (with `exportTypes`) or declares for a cycle. A name another component has already gets a number after it (`RecordType2`). `makeSchemaDeclarations` returns the name of that type as `typeName`, so a host that writes one file per schema imports the type under the name it is exported as.

### Patch Changes

- Updated dependencies [[`5666672`](https://github.com/nakita628/truth/commit/56666726bf5ac250ebde4a692b4a91b4216deae6)]:
  - schema-truth@0.29.0

## 0.28.0

### Minor Changes

- [#843](https://github.com/nakita628/truth/pull/843) [`65c3391`](https://github.com/nakita628/truth/commit/65c3391b05dcc8d23f9e4650ca62b416fbf3f180) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** with `exportTypes`, a component schema whose key is another component's constant name (`FooSchema` beside `Foo`) exports its type as `FooSchemaType`, so it no longer shares the name `FooSchema` with the other component's constant. A type name already taken by another component gets a number after it (`FooSchemaType2`, `CompileType2`).

## 0.27.2

### Patch Changes

- [#840](https://github.com/nakita628/truth/pull/840) [`8cdd458`](https://github.com/nakita628/truth/commit/8cdd458e97c1465138d022564c900cf451bb824d) Thanks [@nakita628](https://github.com/nakita628)! - Leave out the `$defs` and `definitions` an inline schema carries, as a component's are left out
  already. Each was declared where an expression belongs, so a parameter, header, media type, request
  body or response with such a schema did not parse. So did a query parameter that refers to a component
  that carries them.

## 0.27.1

### Patch Changes

- [#834](https://github.com/nakita628/truth/pull/834) [`3d87b61`](https://github.com/nakita628/truth/commit/3d87b61b6b65fd3ef1e39955a80d4cb659bd198f) Thanks [@nakita628](https://github.com/nakita628)! - Read `~1` and `~0` in a `$ref` as `/` and `~` (RFC 6901). `#/$defs/pets~1dog` names the definition
  `pets/dog`, but the generated code named a `Pets1dogSchema` that nothing declares, so it did not load.
- Updated dependencies [[`3d87b61`](https://github.com/nakita628/truth/commit/3d87b61b6b65fd3ef1e39955a80d4cb659bd198f)]:
  - schema-truth@0.28.6

## 0.27.0

### Minor Changes

- [#828](https://github.com/nakita628/truth/pull/828) [`f4059c8`](https://github.com/nakita628/truth/commit/f4059c856ce5b227c17a58bd60d869417133cb92) Thanks [@nakita628](https://github.com/nakita628)! - A required property marked `readOnly` may be left out of a request, and one marked `writeOnly` out of a response. Both were required in both, so a create or an update without the `id` the server gives was refused, and so was a response without a write-only field ([#823](https://github.com/nakita628/truth/issues/823)). A property that is sent anyway is still checked.

  `makeSchemaDeclarations` and `makeSchemasCode` keep the declaration of each component and add one for each direction that reads it otherwise, `PetRequestSchema` and `PetResponseSchema`, with the types `PetRequest` and `PetResponse`. Request bodies, parameters, responses, callbacks and path items name them, and write an inline schema for its direction. A document without such a property gives the same code as before.

  `directionSchema(schema, 'request' | 'response', components.schemas)` is new. A host that calls `toExpression` itself passes a schema through it first. **Breaking** for a host that imports the schemas by the names of `makeSchemaIdentifiers`: what `makeSchemaReplacements` gives for a request or a response may name one of the new declarations, so the names to import are the `varName`s of `makeSchemaDeclarations`.

## 0.26.0

### Minor Changes

- [#825](https://github.com/nakita628/truth/pull/825) [`5ec8e33`](https://github.com/nakita628/truth/commit/5ec8e33e663f5f14af276d642a775e24bebee4c8) Thanks [@nakita628](https://github.com/nakita628)! - Read a parameter whose `schema` is a boolean, which OpenAPI 3.1 allows. `resolveParameter` returned `{ ok: false, error: 'Not a Parameter Object' }` for `schema: true` and `schema: false`, so a host that skips what does not resolve dropped the parameter, and a route took a request without a required one ([#824](https://github.com/nakita628/truth/issues/824)). `true` takes any value, as `{}` does, and `false` takes none. `makeParametersDeclarations` declares such a parameter, and a path item or a callback writes the schema of an inline one, where it left the boolean itself.

  `Parameter['schema']` is `Schema | boolean` now, and `toExpression` and `toExpressionParts` of a `ComponentAdapter` take either. The type change breaks code that reads the `schema` of a parameter as an object without narrowing out the boolean, and a host's own adapter whose `toExpression` takes a `Schema` alone, so this is a `minor` while the version is 0.x.

### Patch Changes

- Updated dependencies [[`5ec8e33`](https://github.com/nakita628/truth/commit/5ec8e33e663f5f14af276d642a775e24bebee4c8)]:
  - schema-truth@0.28.3

## 0.25.2

### Patch Changes

- Updated dependencies [[`e33a0f5`](https://github.com/nakita628/truth/commit/e33a0f5080ad43e457e878c15ec38c0573d577ef)]:
  - schema-truth@0.28.0

## 0.25.1

### Patch Changes

- [#728](https://github.com/nakita628/truth/pull/728) [`5430ae0`](https://github.com/nakita628/truth/commit/5430ae02f4c1083aa9667e0e9068c46f881f4e4c) Thanks [@nakita628](https://github.com/nakita628)! - A recursive Valibot component type-checks when a `not`, an `unevaluatedProperties` or a `patternProperties` stands beside its `allOf`, `anyOf` or `oneOf`. The input is checked before the combinator reads it, so the input type of the schema is `unknown`, and the type written for the component now says so. It named what the combinator takes, which TypeScript refused.
- Updated dependencies [[`5430ae0`](https://github.com/nakita628/truth/commit/5430ae02f4c1083aa9667e0e9068c46f881f4e4c), [`8738490`](https://github.com/nakita628/truth/commit/873849095bb5f633d317eaeb956d215df6177337)]:
  - schema-truth@0.27.0

## 0.25.0

### Minor Changes

- [#704](https://github.com/nakita628/truth/pull/704) [`7d57eb4`](https://github.com/nakita628/truth/commit/7d57eb4145d15c92c559a43f65f8fd3c1a37d6ca) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** the type exported beside a component is named after its key: `export type User=z.infer<typeof UserSchema>`, and `UserParams`, `UserHeader`, `UserMediaType` beside `UserParamsSchema`, `UserHeaderSchema`, `UserMediaTypeSchema`. The `typeAlias` option is removed, as this is what `typeAlias: 'key'` wrote. A name the library's import takes still gets `Type` after it (`CompileType` in TypeBox).

  The type a cycle's annotation names is that type, `Node`, no longer `NodeType`: with `exportTypes` it is the one exported (`export type Node={…}`), in place of a second type inferred from the schema. `ComponentAdapter.renderTypeInfer` takes the type name as its second argument.

### Patch Changes

- Updated dependencies [[`7d57eb4`](https://github.com/nakita628/truth/commit/7d57eb4145d15c92c559a43f65f8fd3c1a37d6ca)]:
  - schema-truth@0.26.0

## 0.24.5

### Patch Changes

- [#702](https://github.com/nakita628/truth/pull/702) [`535b071`](https://github.com/nakita628/truth/commit/535b071b8902a9fb7a2014b122250127d0348187) Thanks [@nakita628](https://github.com/nakita628)! - A `$ref` that points into a component (`#/components/schemas/Envelope/properties/Pet`) is read as the part it points at, in a schema component, an inline schema and a response or request body slot alike. Its last token was read as the component it spells: `Pet.detail` pointing at `Envelope`'s property `Pet` made `Pet` refer to itself (a lazy declaration, or `Type.Cyclic` in TypeBox, of `z.unknown()`), and a response wrote `EnvelopePropertiesPetSchema`, which nothing declares. A value beside the pointer applies with the part, as one beside a component's reference does. A pointer that names nothing, or that the part it points at holds again, is still read as any value. `makeSchemaVarName` gives `undefined` for such a pointer, as for any reference that names no component.

## 0.24.4

### Patch Changes

- [#701](https://github.com/nakita628/truth/pull/701) [`63f0088`](https://github.com/nakita628/truth/commit/63f008887a2d60fc94b6b8f3df7d289cb151a9af) Thanks [@nakita628](https://github.com/nakita628)! - A component that is a boolean schema, which OpenAPI 3.1 allows (`Retired: false`), is handed to the library as it is. It was rebuilt as an object, so `false` became `{}` and took any value: a property that referenced it accepted what the document forbids (`z.any()` where `z.never()` was meant). `true` still takes any value.

- [#696](https://github.com/nakita628/truth/pull/696) [`d40f9ed`](https://github.com/nakita628/truth/commit/d40f9ed83d2089abd820ad1141387c1362100fcb) Thanks [@nakita628](https://github.com/nakita628)! - The adapters read the module schema-truth's `schemaTo<Lib>` writes, as schema-truth no longer hands a document over in parts. Nothing generated changes.
- Updated dependencies [[`d40f9ed`](https://github.com/nakita628/truth/commit/d40f9ed83d2089abd820ad1141387c1362100fcb), [`63f0088`](https://github.com/nakita628/truth/commit/63f008887a2d60fc94b6b8f3df7d289cb151a9af)]:
  - schema-truth@0.25.0

## 0.24.3

### Patch Changes

- [#695](https://github.com/nakita628/truth/pull/695) [`c5a6f5f`](https://github.com/nakita628/truth/commit/c5a6f5f0cde4596798acde8aa260c4cadb75df33) Thanks [@nakita628](https://github.com/nakita628)! - `toIdentifierPascalCase` and `makeSafeKey` are schema-truth's own, re-exported, and a `$ref` is decoded with schema-truth's `safeDecode`: the copies oas-truth kept are gone. Nothing generated changes.
- Updated dependencies [[`c5a6f5f`](https://github.com/nakita628/truth/commit/c5a6f5f0cde4596798acde8aa260c4cadb75df33)]:
  - schema-truth@0.24.0

## 0.24.2

### Patch Changes

- [#694](https://github.com/nakita628/truth/pull/694) [`5efbca0`](https://github.com/nakita628/truth/commit/5efbca05ccb9daeb9dca4385629af3a432850976) Thanks [@nakita628](https://github.com/nakita628)! - Read the graph walk that orders schemas and finds recursion from `schema-truth`, which now exports it, instead of keeping a copy. Nothing generated changes.
- Updated dependencies [[`5efbca0`](https://github.com/nakita628/truth/commit/5efbca05ccb9daeb9dca4385629af3a432850976)]:
  - schema-truth@0.23.0

## 0.24.1

### Patch Changes

- Updated dependencies [[`01046a2`](https://github.com/nakita628/truth/commit/01046a211e9dbcf485b1bd327b2753ff018a7674)]:
  - schema-truth@0.22.0

## 0.24.0

### Minor Changes

- [#688](https://github.com/nakita628/truth/pull/688) [`b00243e`](https://github.com/nakita628/truth/commit/b00243e0b4e6c991b1a46b3c85cb942634617399) Thanks [@nakita628](https://github.com/nakita628)! - Generate a schema that refers back to itself as an object. A builder handed one threw `the schema refers back to itself as an object` ([#244](https://github.com/nakita628/truth/issues/244)). Three cases overflowed the stack instead: a header in a document whose `components.schemas` holds such a schema, a parameter with such a schema, and a path item. A document read with swagger-parser's `dereference` holds a recursion that way; `parseOpenAPI` bundles, and what it returns generates the code it did.

  - A value that leads back to itself and that `components.schemas` names is written as the reference to it (`{ $ref: '#/components/schemas/Node' }`), so the document generates what its bundled form generates.
  - Any other value that leads back to itself is written once, and is left open (`{}`) where it is reached again.

  No builder throws now. `SchemaReplacementsOptions.label`, which named the slot in that error, is deprecated: nothing reads it.

## 0.23.4

### Patch Changes

- [#687](https://github.com/nakita628/truth/pull/687) [`b012f80`](https://github.com/nakita628/truth/commit/b012f8096b56718a83c6893a7e7a5ee33ef81998) Thanks [@nakita628](https://github.com/nakita628)! - Read a `$ref` to `#/components/schemas/constructor`, `toString` or `__proto__`, in a document that declares no schema of that name, as a reference to a missing schema. `components.schemas` was asked with `name in schemas`, which every object answers for the names it inherits, so `makeSchemasCode` declared `ConstructorSchema` as `z.any()` for a schema nobody wrote.
- Updated dependencies [[`b012f80`](https://github.com/nakita628/truth/commit/b012f8096b56718a83c6893a7e7a5ee33ef81998), [`b012f80`](https://github.com/nakita628/truth/commit/b012f8096b56718a83c6893a7e7a5ee33ef81998)]:
  - schema-truth@0.21.0

## 0.23.3

### Patch Changes

- [#686](https://github.com/nakita628/truth/pull/686) [`5283ad0`](https://github.com/nakita628/truth/commit/5283ad0fac850999d32e6820c117c85723e14cd8) Thanks [@nakita628](https://github.com/nakita628)! - Take a schema from schema-truth as parts. An adapter called `schemaTo<Lib>`, dropped every line of the module that began with the word `import`, and matched `export const <Name> = ...` to find the expression. It reads the expression, the comment lines and the declarations from `schemaTo<Lib>Parts` now, and the generated code is the same. The one difference is a line of an expression that begins with the word `import`, which is no longer dropped: only an `enum` string that holds a line break writes such a line, with ArkType and Effect, and that code did not compile before either.
- Updated dependencies [[`5283ad0`](https://github.com/nakita628/truth/commit/5283ad0fac850999d32e6820c117c85723e14cd8)]:
  - schema-truth@0.20.0

## 0.23.2

### Patch Changes

- [#677](https://github.com/nakita628/truth/pull/677) [`727fb32`](https://github.com/nakita628/truth/commit/727fb322510707b05509cba4b81669525dea4896) Thanks [@nakita628](https://github.com/nakita628)! - Read a response alias as the response it names. An entry of `components.responses` may be a Reference Object to another one, with a description of its own, and the bundle keeps it as written, so an operation's `200` named an alias with no `content`. Hosts read no body there and their generated validators dropped the response body, and `makeResponsesDeclarations` skipped the alias ([#657](https://github.com/nakita628/truth/issues/657)). The new `resolveResponse` follows a response's references inside the document to the Response Object they name, with the description of the reference nearest the response, and reports a reference it cannot follow as `{ ok: false, error }`. `makeResponsesDeclarations` declares an alias, under its own name, as the response it names.

## 0.23.1

### Patch Changes

- [#675](https://github.com/nakita628/truth/pull/675) [`5ee6f1f`](https://github.com/nakita628/truth/commit/5ee6f1f83fd83d404c5105a419ddbd20661050e4) Thanks [@nakita628](https://github.com/nakita628)! - Refuse a TypeSpec program whose OpenAPI emitter reports an error for the document `parseOpenAPI` reads. The emitter leaves out the operation it reports (a `@route` with a query string is `@typespec/openapi3/path-query`) and returns the rest of the document, so `parseOpenAPI` returned `ok: true` without the operation, and hosts deleted the handler they had generated for it. Such a program now comes back as `{ ok: false, error }`, with each error's code and message, before anything is bundled ([#656](https://github.com/nakita628/truth/issues/656)).

## 0.23.0

### Minor Changes

- [#674](https://github.com/nakita628/truth/pull/674) [`db0ad19`](https://github.com/nakita628/truth/commit/db0ad193b8ddfc55db3387365a59289bb2c9a163) Thanks [@nakita628](https://github.com/nakita628)! - Type an entry of `components.parameters` as `Parameter | Reference`, as OpenAPI 3.1 does, and add `resolveParameter(parameter, document)`, which follows a parameter's references inside the document to the Parameter Object they name. A parameter alias with a description of its own (`Alias: { $ref: '#/components/parameters/Limit', description: 'Page size' }`) is kept as written in the bundle. It has no `name` or `in`, so hosts that looked the parameter up once dropped it, and the route checked no `limit`. The resolver never throws: a reference that names nothing, one that names no Parameter Object and one that leads back to itself come back as `{ ok: false, error }`. `makeParametersDeclarations` now declares such an alias as the parameter it names, under its own name ([#642](https://github.com/nakita628/truth/issues/642)).

  The type change breaks code that reads an entry without narrowing out the `Reference`, so this is a `minor` while the version is 0.x.

## 0.22.1

### Patch Changes

- [#672](https://github.com/nakita628/truth/pull/672) [`da0cad9`](https://github.com/nakita628/truth/commit/da0cad97e400df6581e34423c657a55e085abe48) Thanks [@nakita628](https://github.com/nakita628)! - Wrap only the references to a recursive schema in its lazy form, on the Zod, Valibot and Effect adapters. The scanner that adds the wrapper read the source as identifiers and quoted strings only. A quote inside a `pattern` began a string, so the reference after it stayed eager, and `Cannot access 'NodeSchema' before initialization` stopped the module from loading. A schema's name inside a `pattern` was wrapped into its regular expression, which then took other values. A property named like the schema became the key `z.lazy(() => NodeSchema):`. Regular expression literals, comments, property names after `.`, and object keys are now left as they are ([#646](https://github.com/nakita628/truth/issues/646)).

## 0.22.0

### Minor Changes

- [#632](https://github.com/nakita628/truth/pull/632) [`4d81051`](https://github.com/nakita628/truth/commit/4d8105155163446f5d93bbf06b67339b89d7d62a) Thanks [@nakita628](https://github.com/nakita628)! - Type an entry of `components.requestBodies` as `RequestBody | Reference`, as OpenAPI defines it, and add `resolveRequestBody(requestBody, document)`, which follows a request body's references to the Request Body Object they name. A described alias (`Alias: { $ref: '#/components/requestBodies/NewPet', description: 'For creation' }`) was typed as a body with no `$ref`, so a host that looked for `content` on it, or followed one reference, emitted a route that checked no body ([#620](https://github.com/nakita628/truth/issues/620)). The resolver reads any reference inside the document, a bundled `#/paths/...` one too, gives the description of the nearest reference, and returns `{ ok: false, error }` for a reference that names nothing, names no Request Body Object or leads back to itself. Code that reads `components.requestBodies` entries now narrows out the `Reference` first.

## 0.21.1

### Patch Changes

- [#630](https://github.com/nakita628/truth/pull/630) [`e7e4749`](https://github.com/nakita628/truth/commit/e7e4749b07ef8e0a81cec20864857cb427c733b1) Thanks [@nakita628](https://github.com/nakita628)! - `parseOpenAPI` refuses a TypeSpec program with more than one `@service`, with an `error` that names the services. TypeSpec emits one document per service, and the first one came back as the program's document, so a caller that regenerates from it took the other services' operations for deleted ([#621](https://github.com/nakita628/truth/issues/621)).

## 0.21.0

### Minor Changes

- [#625](https://github.com/nakita628/truth/pull/625) [`2beaa6d`](https://github.com/nakita628/truth/commit/2beaa6d11ff50e50103ab8a9546412ee4a9c2101) Thanks [@nakita628](https://github.com/nakita628)! - Let a host leave schema-truth's code extensions out: `makeAdapter(lib, { unsafeCodeExtensions: false })` hands `unsafeCodeExtensions: false` to every schema the adapter emits, through `toExpression`, `toExpressionParts` and `makeSchemaDeclarations` alike, so `x-codec`, `x-transform`, `x-refine` and the rest are ignored, as they are in schema-truth by default. Without the option, or with `true`, the adapter reads them as before. A host that takes no code from the documents it reads, such as one that reads them from outside its trust boundary, can now stay on the current oas-truth.

## 0.20.0

### Minor Changes

- [#623](https://github.com/nakita628/truth/pull/623) [`d63ba14`](https://github.com/nakita628/truth/commit/d63ba1428093705052b7f7b5df69f5a05621d122) Thanks [@nakita628](https://github.com/nakita628)! - Read a property of an object emitted with `paramIn` as the media type the `properties` option gives it: `properties: { filter: { contentType: 'application/json' } }` parses that property's text as JSON before checking it, as `contentType` does for the root, while the other properties are still read from text. A host that gathers the parameters of one location into one object, one of them given by `content`, can now check that one too. oas-truth's `toExpression` takes the `properties` option and hands it on.

### Patch Changes

- Updated dependencies [[`d63ba14`](https://github.com/nakita628/truth/commit/d63ba1428093705052b7f7b5df69f5a05621d122)]:
  - schema-truth@0.19.0

## 0.19.0

### Minor Changes

- [#618](https://github.com/nakita628/truth/pull/618) [`9e44ca8`](https://github.com/nakita628/truth/commit/9e44ca82ca59f54b6bb22481fdf6b40cb88193bf) Thanks [@nakita628](https://github.com/nakita628)! - Every adapter now reads schema-truth's code extensions (`x-codec`, `x-transform`, `x-pipe`, `x-refine`, ...) without an opt-in, and no longer writes the `// @generated-with-unsafe-code-extensions` marker. `makeAdapter` takes the library alone: the `unsafeCodeExtensions` option and the `AdapterOptions` type are removed.

## 0.18.0

### Minor Changes

- [#612](https://github.com/nakita628/truth/pull/612) [`9085a2d`](https://github.com/nakita628/truth/commit/9085a2d5261e00494eb29a111618befa8b433a99) Thanks [@nakita628](https://github.com/nakita628)! - Give every target a code extension that replaces the schema of the node it sits on, named after the library's own concept and read only with `unsafeCodeExtensions: true`. Effect Schema and TypeBox read `x-codec`, as Zod does; Valibot and ArkType have no codec, so a complete `x-transform` (`v.pipe(v.date(), v.transform(...))`) and a complete `x-morph` (`type("Date").pipe(...)`) replace the node. A bare `v.transform(...)` action and an ArkType chain fragment that starts with a dot are appended as before. Zod now reads `x-codec` on any node (an object, an array). `schemaToTypebox` takes `unsafeCodeExtensions`, and oas-truth's TypeBox adapter hands it on.

### Patch Changes

- Updated dependencies [[`9085a2d`](https://github.com/nakita628/truth/commit/9085a2d5261e00494eb29a111618befa8b433a99)]:
  - schema-truth@0.18.0

## 0.17.0

### Minor Changes

- [#609](https://github.com/nakita628/truth/pull/609) [`a59a3f0`](https://github.com/nakita628/truth/commit/a59a3f05b422fd4b6cac2180e65937b633371944) Thanks [@nakita628](https://github.com/nakita628)! - Let a host turn on schema-truth's code extensions through the adapter: `makeAdapter(lib, { unsafeCodeExtensions: true })`. The option is handed on to every schema the adapter emits (`toExpression`, `toExpressionParts`, `makeSchemaDeclarations`), is off by default, and changes nothing for TypeBox.

## 0.16.1

### Patch Changes

- Updated dependencies [[`fada38e`](https://github.com/nakita628/truth/commit/fada38ee1603315688f19aca2d8f5eefce3f66b4)]:
  - schema-truth@0.17.0

## 0.16.0

### Minor Changes

- [#586](https://github.com/nakita628/truth/pull/586) [`f42ae44`](https://github.com/nakita628/truth/commit/f42ae4402a643c7b0920309813681e56c048366d) Thanks [@nakita628](https://github.com/nakita628)! - Make the `OpenAPI` type say what `parseOpenAPI` returns. `paths` and an operation's `responses` are optional, as they are in OpenAPI 3.1, and a key of `paths` is a path (`/...`, a `PathItem`) or a specification extension (`x-...`, `unknown`), so a document with `x-an-extension: null` under `paths`, with only `webhooks`, or with an operation that declares no responses no longer breaks code that trusted the type. Breaking for type checking only: read `paths ?? {}` and `responses ?? {}`, and take path items through keys that start with `/`. The returned document is unchanged.

## 0.15.1

### Patch Changes

- [#583](https://github.com/nakita628/truth/pull/583) [`e118a81`](https://github.com/nakita628/truth/commit/e118a8178f0eafa987c6c22a93aad480dca1cd02) Thanks [@nakita628](https://github.com/nakita628)! - Keep two components of one kind apart when their keys read as one identifier: `components.parameters` with both `id` and `Id` now declares `IdParamsSchema` and `Id2ParamsSchema` instead of `IdParamsSchema` twice. The same holds for responses, headers, request bodies, examples, links, callbacks, path items, media types and security schemes, the way `components.schemas` already did; `makeSchemaIdentifiers(components.<kind>)` gives the name of each key.

## 0.15.0

### Minor Changes

- [#570](https://github.com/nakita628/truth/pull/570) [`74653d8`](https://github.com/nakita628/truth/commit/74653d83fadd39846847541c933eb21b39ca301b) Thanks [@nakita628](https://github.com/nakita628)! - The Valibot output declares an optional property with `v.exactOptional()` instead of `v.optional()`, as the Zod output does with `.exactOptional()` and the Effect output with `Schema.optionalKey`. JSON has no `undefined`, so an optional property may be left out, not set to `undefined`:

  - `{ age: undefined }` is refused where it used to pass, and the inferred type is `age?: number` instead of `age?: number | undefined`.
  - An object whose properties are all optional is no longer written as `v.partial(v.object({ ... }))`, which wraps every entry in `v.optional()`; each property carries its own `v.exactOptional()`.

  A property with a `default` keeps `v.optional(schema, default)`.

### Patch Changes

- Updated dependencies [[`74653d8`](https://github.com/nakita628/truth/commit/74653d83fadd39846847541c933eb21b39ca301b)]:
  - schema-truth@0.16.0

## 0.14.0

### Minor Changes

- [#568](https://github.com/nakita628/truth/pull/568) [`23db709`](https://github.com/nakita628/truth/commit/23db709d8cfb6d94f38cb5f68e2c3e8807819888) Thanks [@nakita628](https://github.com/nakita628)! - `parseOpenAPI` hands back what swagger-parser's `bundle()` returns, and nothing more. Two things it did on top are gone:

  - An OpenAPI 3.2 document is refused, as swagger-parser refuses it (`Unsupported OpenAPI version: 3.2.0. ...`). It used to be bundled as 3.1.2 and handed back as 3.2.
  - A `$ref` that names no component (a pointer into `paths`, or inside a component schema such as `#/components/schemas/Account/definitions/status`) is left as it is written. It used to be replaced by the schema it names or declared as a component of its own.

## 0.13.20

### Patch Changes

- [#566](https://github.com/nakita628/truth/pull/566) [`d730f6b`](https://github.com/nakita628/truth/commit/d730f6b4f5baad8876fa463c58bef66d25fb7ec0) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: the members of a `$ref` cycle share one `scope` in the module `makeSchemasCode` writes. Each member built the whole scope for itself (`export const ASchema=scope({...}).export().ASchema`), so a cycle of 13 schemas was built 13 times: on the Figma API schemas that alone took more than 2.6 GB. The scope is now declared once, ahead of its first member, and each member selects its entry (`const ACycle=scope({...}).export()`, `export const ASchema=ACycle.ASchema`).

  A declaration from `makeSchemaDeclarations` keeps `code` as it was, for a file of its own, and gains `shared` (`name`, `container`, `code`) for a host that writes one module. A cycle of one member is unchanged.

## 0.13.19

### Patch Changes

- [#532](https://github.com/nakita628/truth/pull/532) [`a307508`](https://github.com/nakita628/truth/commit/a3075086ca69a03e881b3e7efe9c3de60eca1e94) Thanks [@nakita628](https://github.com/nakita628)! - - **Inline parameters:** a parameter given by `schema` in a path item or callback now reads its text with its `in`, `style`, `explode` and `allowEmptyValue`, as the same parameter under `components.parameters` does. `?ids=1,2` with `style: form, explode: false` is read as `[1, 2]`.
  - **TypeBox, `content` headers and parameters:** an inline header or parameter given by `content` stays plain data, its `$ref`s included, as it is left undeclared under `components`, instead of a schema that checks the raw text.
  - An example's value or a Link Object is left as data whatever its keys are named, and a header or callback named `example`, `examples` or `links` is read as any other.

## 0.13.18

### Patch Changes

- [#525](https://github.com/nakita628/truth/pull/525) [`952bfe9`](https://github.com/nakita628/truth/commit/952bfe98107abe9e4b5bdcfa6248dfb0cd1ab1d6) Thanks [@nakita628](https://github.com/nakita628)! - A parameter whose schema refers to a component is read from wire text as the same schema written inline is. `{ $ref: '#/components/schemas/Count' }` with `Count: { type: 'integer' }` was the component's own declaration (`CountSchema`), which is emitted for a JSON value, so `?count=5` was checked as the text `"5"` against an integer and refused. The component's schema is now read in the parameter's place. A reference to a string or string enum, a recursive reference and a schema holding a `discriminator` stay references.

  The TypeBox import line of a parameters filenames `Codec` when the code calls it.

## 0.13.17

### Patch Changes

- [#523](https://github.com/nakita628/truth/pull/523) [`7db792e`](https://github.com/nakita628/truth/commit/7db792e35b80700bdd4bdc5871dc687e7c4efda7) Thanks [@nakita628](https://github.com/nakita628)! - Parameter, header and media type declarations carry the comment lines schema-truth writes for them, as component schemas do: the `// ⚠️ enum member … is never read from the wire` note of a wire enum or union, and TypeBox's `// FIXME` for a keyword it does not enforce. They were dropped, so the generated file gave no sign of either.

## 0.13.16

### Patch Changes

- [#504](https://github.com/nakita628/truth/pull/504) [`85d3673`](https://github.com/nakita628/truth/commit/85d367329546b05a5989650aae3f8562fec47cd9) Thanks [@nakita628](https://github.com/nakita628)! - A `default` written beside a `$ref` to a component (`{ $ref: '#/components/schemas/Direction', default: 'right' }` where the enum is `Left | Right`) is read against that component, in component schemas, parameters, headers, media types and inline schemas, for every target. One the component does not take is left out: it was written as it stood, and the generated module did not type-check (`TS2769` in Zod). `oas-truth` hands the components to `schema-truth` as `definitions`, which reads them as it reads a document's own.
- Updated dependencies [[`85d3673`](https://github.com/nakita628/truth/commit/85d367329546b05a5989650aae3f8562fec47cd9)]:
  - schema-truth@0.15.70

## 0.13.15

### Patch Changes

- [#467](https://github.com/nakita628/truth/pull/467) [`3614031`](https://github.com/nakita628/truth/commit/3614031f4301759f9b19cb1f1c7c94667e0df2d7) Thanks [@nakita628](https://github.com/nakita628)! - Document that a header or parameter whose `content` media type gives OpenAPI 3.2's `itemSchema` instead of `schema` is left undeclared: the specification does not say how its single text splits into items.

## 0.13.14

### Patch Changes

- [#463](https://github.com/nakita628/truth/pull/463) [`37d7973`](https://github.com/nakita628/truth/commit/37d7973146bf18c10af7ca779660a6220a283a8d) Thanks [@nakita628](https://github.com/nakita628)! - The schemas builder writes one declaration for a component that carries its own `definitions` or `$defs`, and no longer reads a `$ref` inside an `x-` extension, an `example` or a `default` as a reference between components. Both used to give `export const AccountSchema=type _AccountSchema = …` or `export const NodeSchema=const ChildSchema = …`, which does not parse.

## 0.13.13

### Patch Changes

- [#461](https://github.com/nakita628/truth/pull/461) [`213f5db`](https://github.com/nakita628/truth/commit/213f5db166e4c1b30278df20daf326cf47a180a9) Thanks [@nakita628](https://github.com/nakita628)! - `parseOpenAPI` resolves a `$ref` that names no component. A pointer into `paths`, which a bundler writes where an external fragment is used twice, is replaced by the schema it names, and a schema pointed at inside a component schema (`#/components/schemas/Account/definitions/status`) is declared as a component of its own (`AccountStatus`). Such a pointer used to reach the code builders, which wrote it as an identifier nothing declares (`Paths1petsPostRequestBodyContentApplication1jsonSchema`).

## 0.13.12

### Patch Changes

- [#458](https://github.com/nakita628/truth/pull/458) [`08619de`](https://github.com/nakita628/truth/commit/08619de645ddf68fffaa7112853f6423ed4958eb) Thanks [@nakita628](https://github.com/nakita628)! - Valibot: the input type of a recursive component spells an `integer` with `format: int64`, `uint64` or `bigint` as `bigint | number | string`, which is what the schema reads a bigint from. The annotated declaration of such a component now type-checks.

## 0.13.11

### Patch Changes

- [#212](https://github.com/nakita628/truth/pull/212) [`46c6adc`](https://github.com/nakita628/truth/commit/46c6adcf094c76e936eb4db796f957cc5574fd47) Thanks [@Cynnamoroll](https://github.com/Cynnamoroll)! - Keep the input and output types of referenced schemas separate in recursive Valibot declarations, so callers can omit fields supplied by defaults.

## 0.13.10

### Patch Changes

- [#228](https://github.com/nakita628/truth/pull/228) [`66fbf4d`](https://github.com/nakita628/truth/commit/66fbf4dc958dd45ab8f3ec56fd6c96e5dfb23d3e) Thanks [@Cynnamoroll](https://github.com/Cynnamoroll)! - Match recursive object annotations to the generated validators when a schema has both named properties and schema-valued additional properties. Named fields keep their types, and the validator still checks additional values at runtime.

## 0.13.9

### Patch Changes

- [#210](https://github.com/nakita628/truth/pull/210) [`2af0075`](https://github.com/nakita628/truth/commit/2af0075e0161f8ded042b4342fe3a9c83828ff68) Thanks [@Cynnamoroll](https://github.com/Cynnamoroll)! - Keep `null` in recursive component helper types for nullable enums, literals, references, and schema combinations.

## 0.13.8

### Patch Changes

- [#450](https://github.com/nakita628/truth/pull/450) [`6352421`](https://github.com/nakita628/truth/commit/63524214e9b7f42a769f61c2fabde5fde23c3817) Thanks [@nakita628](https://github.com/nakita628)! - The helper type of a recursive component spells an `integer` with `format: int64`, `uint64` or `bigint` as `bigint`, which is what the Zod and Effect schemas decode it to. It was `number`, so the annotated declaration did not type-check (`TS2322`).

## 0.13.7

### Patch Changes

- [#447](https://github.com/nakita628/truth/pull/447) [`0251faa`](https://github.com/nakita628/truth/commit/0251faa72d1f08f7c79392630f715c11e8c988c1) Thanks [@nakita628](https://github.com/nakita628)! - `parseOpenAPI` reads an OpenAPI 3.2 document. It used to stop with `Unsupported OpenAPI version: 3.2.0`, because swagger-parser's list of versions ends at 3.1.2.

## 0.13.6

### Patch Changes

- [#300](https://github.com/nakita628/truth/pull/300) [`a2fcde8`](https://github.com/nakita628/truth/commit/a2fcde8ed97de383c6432d420e1bab82c778e981) Thanks [@nakita628](https://github.com/nakita628)! - A header or parameter given by `content` now reads the same in every slot. Inside a response, request body, path item or callback, a JSON `content` header or parameter is parsed before the check, as `components.headers` and `components.parameters` already parse it. A `content` entry that is a `$ref` to `components.mediaTypes` is resolved. A parameter whose `content` is not JSON is read as plain text, not split by its location's default style.
- Updated dependencies [[`a2fcde8`](https://github.com/nakita628/truth/commit/a2fcde8ed97de383c6432d420e1bab82c778e981)]:
  - schema-truth@0.15.17

## 0.13.5

### Patch Changes

- [#283](https://github.com/nakita628/truth/pull/283) [`abd6b90`](https://github.com/nakita628/truth/commit/abd6b9021843fedc22e561ba83f21f8c1d309b69) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: inside a scope, `x-readonly`, `x-brand` and the code-extension wrappers are written as a thunk through the scope (`() => $.type(def).readonly()`), so a wrapped definition that names a scope alias loads instead of throwing "is unresolvable". oas-truth declares such a `$`-named scope in its cyclic declarations.
- Updated dependencies [[`abd6b90`](https://github.com/nakita628/truth/commit/abd6b9021843fedc22e561ba83f21f8c1d309b69)]:
  - schema-truth@0.15.13

## 0.13.4

### Patch Changes

- [#273](https://github.com/nakita628/truth/pull/273) [`1af0746`](https://github.com/nakita628/truth/commit/1af074654d6598ba2f402550a09aaf90140bd21a) Thanks [@nakita628](https://github.com/nakita628)! - Never overwrite an explicit discriminator `mapping` entry: a key whose target is in another document (`Foo: other.yaml#/Foo`) now stays as written, and a cycle member or renamed member whose name spells it gets no value of its own, as for a key that resolves here ([#74](https://github.com/nakita628/truth/issues/74)).
- Updated dependencies [[`1af0746`](https://github.com/nakita628/truth/commit/1af074654d6598ba2f402550a09aaf90140bd21a)]:
  - schema-truth@0.15.11

## 0.13.3

### Patch Changes

- [#271](https://github.com/nakita628/truth/pull/271) [`bdc4eab`](https://github.com/nakita628/truth/commit/bdc4eabaf585e8fa911d267bf9427b69f4619c06) Thanks [@nakita628](https://github.com/nakita628)! - Throw a clear error naming the slot and the pointer when a schema refers back to itself as an object (a dereferenced document's `s.properties.self = s`), instead of overflowing the stack.

## 0.13.2

### Patch Changes

- [#245](https://github.com/nakita628/truth/pull/245) [`c8b0a08`](https://github.com/nakita628/truth/commit/c8b0a08652d0c43db9f91745b6df1e30116bcdb2) Thanks [@nakita628](https://github.com/nakita628)! - Inline schemas (headers, parameters, media types and `makeSchemaReplacements`) render a `$ref` by its collision rename, as component declarations do; a discriminator member that is a component alias takes the own values of the schema it names; and a header or parameter given by `content` is declared from the schema of its media type, its JSON text parsed before the check, for the libraries that can parse it (Zod, Valibot, ArkType, Effect). `ToExpressionOptions` gains `contentType` and `ComponentAdapter` gains `readsContentType`.

## 0.13.1

### Patch Changes

- [#190](https://github.com/nakita628/truth/pull/190) [`3879ed6`](https://github.com/nakita628/truth/commit/3879ed60ed522fb1296f20fe5912f462f382a22e) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot and Effect: a self-recursive component renamed by an identifier collision (`FooBar` beside `foo-bar` becomes `FooBar2`) now gets a cyclic type that refers to itself (`type FooBar2Type={child?:FooBar2Type}`). It used to read its own renamed `$ref` as another schema, which gave `z.infer<typeof FooBar2Schema>` (TS2502), or the wrong schema when a `FooBar2` key also existed.

## 0.13.0

### Minor Changes

- [#188](https://github.com/nakita628/truth/pull/188) [`55dc8e2`](https://github.com/nakita628/truth/commit/55dc8e282286931cf111fe4085629d1216cdfef4) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a non-cyclic split file now imports `type` only when its code calls it. A file that calls neither `type` nor `scope`, such as a `$ref` alias (`export const FooSchema=BarSchema`), gets no `arktype` import. It used to always import `type`, which failed `noUnusedLocals` (TS6133). Breaking for hosts: `SchemaDeclaration.importLine`, `schemaImportLine` and the ArkType adapter's `renderImport` can now return `''`. A host that writes split files should leave the line and its blank-line separator out when it is empty, and should not reuse one declaration's line for others.

## 0.12.1

### Patch Changes

- Updated dependencies [[`f0f9374`](https://github.com/nakita628/truth/commit/f0f9374e94c6ee4a24fcc7dffc6743bfc0a28ddd)]:
  - schema-truth@0.15.0

## 0.12.0

### Minor Changes

- [#157](https://github.com/nakita628/truth/pull/157) [`cac694d`](https://github.com/nakita628/truth/commit/cac694d08aea6767b79e425c45e843d46d69a8d1) Thanks [@nakita628](https://github.com/nakita628)! - An inline schema (a media type, a parameter or header given by `schema`, or the content of a request body, response, callback or path item) now pins a discriminator's unmapped members to their own `const` / `enum` values, as `components.schemas` declarations already do. `makeSchemaReplacements` takes the document's `components.schemas` as a new `schemas` option for this.

## 0.11.4

### Patch Changes

- Updated dependencies [[`1eae6ce`](https://github.com/nakita628/truth/commit/1eae6cebf6ca3a45bb7791a0c331a2f7855d0d9d)]:
  - schema-truth@0.14.0

## 0.11.3

### Patch Changes

- [#147](https://github.com/nakita628/truth/pull/147) [`70f4015`](https://github.com/nakita628/truth/commit/70f4015ad932bdd86890e34aaf4633b61cec9ab8) Thanks [@nakita628](https://github.com/nakita628)! - Keep a discriminator right across component identifier collisions: an unmapped member renamed by a collision (`FooBar2`) takes its schema key as its implicit value, and `mapping` targets follow the rename. A `$ref` beside a discriminated `oneOf` inside a `$ref` cycle is localized like any other node, and an ArkType cyclic file imports `type` only when its code calls it.

## 0.11.2

### Patch Changes

- Updated dependencies [[`21b2491`](https://github.com/nakita628/truth/commit/21b2491536dc60bc3c2d061e0ad92527dc2ed101)]:
  - schema-truth@0.13.0

## 0.11.1

### Patch Changes

- [#118](https://github.com/nakita628/truth/pull/118) [`4e416e2`](https://github.com/nakita628/truth/commit/4e416e261730ead6625c5ead923f7567e9f26c2a) Thanks [@nakita628](https://github.com/nakita628)! - A TypeBox `boolean` / `number` / `integer` parameter read from text, and every `date` node, now keeps its `description`, `examples` (as wire text), `deprecated`, `externalDocs`, `readOnly` and `writeOnly` on the inner `Type.String`. It also keeps a non-empty `x-error-message` / `x-pattern-message` as `errorMessage`.
- Updated dependencies [[`4e416e2`](https://github.com/nakita628/truth/commit/4e416e261730ead6625c5ead923f7567e9f26c2a)]:
  - schema-truth@0.12.1

## 0.11.0

### Minor Changes

- [#115](https://github.com/nakita628/truth/pull/115) [`6655334`](https://github.com/nakita628/truth/commit/66553348bc7690175bd7a39dff96339a2f1b9174) Thanks [@nakita628](https://github.com/nakita628)! - Valibot wire parameters are fully documented on the input side (`@valibot/to-json-schema` with `typeMode: 'input'`). A pipe that reads text through a transform now starts with `v.metadata(...)` holding the spec's own schema. This covers arrays, nullable parameters, booleans, literals, 64-bit integers and parameter objects. Number pipes also carry `format`, `description`, `examples` and `deprecated`.

### Patch Changes

- Updated dependencies [[`6655334`](https://github.com/nakita628/truth/commit/66553348bc7690175bd7a39dff96339a2f1b9174)]:
  - schema-truth@0.12.0

## 0.10.0

### Minor Changes

- [#111](https://github.com/nakita628/truth/pull/111) [`20ebf40`](https://github.com/nakita628/truth/commit/20ebf40225ac1915d92c0429fa5704d2ecac0cbc) Thanks [@nakita628](https://github.com/nakita628)! - A `discriminator` member that no `mapping` entry names, has no `const` / `enum` of its own, and whose schema name is already a `mapping` key for another schema now keeps no discriminator constraint, instead of taking that name (or, inside an ArkType `scope` / TypeBox `Type.Cyclic`, the local alias such as `CompoundFilterSchema`) as its value.

### Patch Changes

- Updated dependencies [[`20ebf40`](https://github.com/nakita628/truth/commit/20ebf40225ac1915d92c0429fa5704d2ecac0cbc)]:
  - schema-truth@0.11.0

## 0.9.0

### Minor Changes

- [#108](https://github.com/nakita628/truth/pull/108) [`deb6978`](https://github.com/nakita628/truth/commit/deb69785651a44c5273f2cedc8c906799e4d182f) Thanks [@nakita628](https://github.com/nakita628)! - A `discriminator` member that no `mapping` entry names now takes the values its own discriminator property is held to (`const` or `enum` strings) instead of its schema name, in every generator, less any value another member, a mapping key or another member's schema name also claims, and falls back to the schema name when none is left. This departs from the OpenAPI specification's implicit mapping on purpose: a document such as OpenAI's `CompoundFilter`, whose member declares `type: { enum: [eq, ne] }`, now validates as intended, and ArkType no longer throws at load.

### Patch Changes

- Updated dependencies [[`deb6978`](https://github.com/nakita628/truth/commit/deb69785651a44c5273f2cedc8c906799e4d182f)]:
  - schema-truth@0.10.0

## 0.8.2

### Patch Changes

- Updated dependencies [[`9bf2913`](https://github.com/nakita628/truth/commit/9bf2913ce39aefc808cceb946142cc597d9c050d), [`c4eabb4`](https://github.com/nakita628/truth/commit/c4eabb449511227067b25da1f42af95f66f6edf3)]:
  - schema-truth@0.9.0

## 0.8.1

### Patch Changes

- [#71](https://github.com/nakita628/truth/pull/71) [`29d9339`](https://github.com/nakita628/truth/commit/29d9339cee2f6fed729b259dff93a23b289f9741) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: inside `scope({...})` (a document with `$defs`, or an oas-truth `$ref` cycle), an array whose items are a tuple or object definition is now the tuple expression `[items, "[]"]` instead of the global `type(items).array()`, which could not resolve the scope's aliases. oas-truth keeps the schema name (`'CompoundFilter'`) as the implicit discriminator value of a member of a cycle, instead of its scope alias.
- Updated dependencies [[`29d9339`](https://github.com/nakita628/truth/commit/29d9339cee2f6fed729b259dff93a23b289f9741)]:
  - schema-truth@0.8.15

## 0.8.0

### Minor Changes

- [#41](https://github.com/nakita628/truth/pull/41) [`fdc1341`](https://github.com/nakita628/truth/commit/fdc13417a12ae49a8d7df7bc8334698119443caf) Thanks [@nakita628](https://github.com/nakita628)! - Return types are inferred instead of declared. `oas-truth` no longer exports the `Result` type: `parseOpenAPI` still resolves to `{ ok: true, value } | { ok: false, error }`, now inferred from its returns, so code that imported `Result` should use `Awaited<ReturnType<typeof parseOpenAPI>>` or its own alias. `isOpenAPIInput` and the `OpenAPIInput` type are removed too (the input type is `Parameters<typeof parseOpenAPI>[0]`): `parseOpenAPI` still rejects an unsupported string with `{ ok: false, error }`, so pass the value to it and read the result. The emitted code does not change.

### Patch Changes

- Updated dependencies [[`fdc1341`](https://github.com/nakita628/truth/commit/fdc13417a12ae49a8d7df7bc8334698119443caf)]:
  - schema-truth@0.8.8

## 0.7.1

### Patch Changes

- [#32](https://github.com/nakita628/truth/pull/32) [`e1ec0c8`](https://github.com/nakita628/truth/commit/e1ec0c8ca6c53d2ae178eddcf0710f11e3065227) Thanks [@nakita628](https://github.com/nakita628)! - Annotate an Effect recursive declaration as `Schema.Codec<T, unknown>` instead of `Schema.Schema<T>`, so it decodes and passes to `Schema.toStandardSchemaV1` again, while a member that encodes differently (a property with a `default`) still type-checks.
