# oas-truth

Read OpenAPI / TypeSpec as the single source of truth and get a typed `OpenAPI` document back.

## Installation

```sh
npm install oas-truth
```

## Quick Start

```ts
import { parseOpenAPI } from 'oas-truth'

// a .yaml / .yml / .json / .tsp file, or an http(s) URL
const result = await parseOpenAPI('openapi.yaml')

if (result.ok) {
  result.value // resolved, typed OpenAPI document
} else {
  console.error(result.error)
}
```

`parseOpenAPI` does the following:

- OpenAPI documents (`.json` / `.yaml` / `.yml` files and `http://` / `https://` URLs) are bundled
  with `@apidevtools/swagger-parser` to resolve external `$ref`s. The document is what
  swagger-parser returns: the OpenAPI versions it reads (3.0 and 3.1) are read, and a `$ref`
  inside the document is left as it is written
- TypeSpec files (`.tsp`) are compiled with `@typespec/compiler` and then bundled; the compiler is
  loaded only for a `.tsp` input. A program has to define one `@service`: TypeSpec emits one
  document per service, so a program with more is refused with an `error` that names them. An
  error the OpenAPI emitter reports for the document is refused too, with its code: the emitter
  leaves out the operation it reports (a `@route` with a query string), and the document without
  it would make the operation look deleted
- Returns `{ ok: true, value } | { ok: false, error }` and never throws: an
  unsupported input, a missing file, an unreachable URL, a TypeSpec diagnostic and an error of
  the OpenAPI emitter all come back as `error`

The `OpenAPI` type describes that document as it is, with nothing added or taken out. What a document may leave out is optional (`paths` when it has only `webhooks` or `components`, an operation's `responses`), and a key of `paths` is either a path (`/pets/{id}`, a path item) or a specification extension (`x-...`, `unknown`):

```ts
function isPath(key: string): key is `/${string}` {
  return key.startsWith('/')
}

const paths = result.value.paths ?? {}
for (const key of Object.keys(paths).filter(isPath)) {
  paths[key] // PathItem | undefined
}
```

The input is typed as a template literal union of these documents (`Parameters<typeof parseOpenAPI>[0]`). A string that names none of them is checked at runtime too and comes back as `{ ok: false, error }` before anything is read.

## Request bodies

An operation's `requestBody`, and an entry of `components.requestBodies`, may be a Reference Object (`RequestBody | Reference`), one that names another reference in turn: `Alias: { $ref: '#/components/requestBodies/NewPet', description: 'For creation' }`. The bundle keeps such a chain as it is written, and points a body the document uses twice at the place it first put it (`#/paths/~1pets/post/requestBody`). `resolveRequestBody` follows any reference inside the document to the Request Body Object it stands for, with the description of the reference nearest the body. It never throws: a reference that names nothing, one that names no Request Body Object and one that leads back to itself come back as `{ ok: false, error }`, so a host can stop before it emits a route that checks no body.

```ts
const body = resolveRequestBody(operation.requestBody, result.value)
if (!body.ok) throw new Error(body.error)
body.value.content // the media types of the body the reference names
```

## Parameters

An entry of `components.parameters` may be a Reference Object too (`Parameter | Reference`), as an operation's `parameters` already may: `Alias: { $ref: '#/components/parameters/Limit', description: 'Page size' }`. Such an alias has no `name` or `in` of its own. A host that merges an operation's parameters by location and name reads it through `resolveParameter`, which follows any reference inside the document to the Parameter Object it stands for, with the description of the reference nearest the parameter. It never throws: a reference that names nothing, one that names no Parameter Object and one that leads back to itself come back as `{ ok: false, error }`, so a host can stop before it emits a route that leaves the parameter unchecked. `makeParametersDeclarations` declares an alias, under its own name, as the parameter it names, and leaves out one it cannot resolve.

```ts
const parameter = resolveParameter(operation.parameters[0], result.value)
if (!parameter.ok) throw new Error(parameter.error)
parameter.value.name // 'limit', the name of the parameter the reference names
```

OpenAPI 3.1 takes a boolean as a Schema Object, so the `schema` of a parameter is typed `Schema | boolean`: `true` takes any value, as `{}` does, and `false` takes none. A required parameter has to be sent whatever its schema takes. `toExpression` reads either (`z.any()` and `z.never()` in Zod).

## Responses

An entry of `components.responses` may be a Reference Object to another one, with a description of its own: `Alias: { $ref: '#/components/responses/Pet', description: 'Found' }`. The bundle keeps such an alias as it is written, so an operation's response may name it, and the alias has no `content` of its own. A host reads a response through `resolveResponse`, which follows any reference inside the document to the Response Object it stands for, with the description of the reference nearest the response. It never throws: a reference that names nothing, one that names no Response Object and one that leads back to itself come back as `{ ok: false, error }`, so a host can stop before it emits a route that checks no response body. `makeResponsesDeclarations` declares an alias, under its own name, as the response it names, and leaves out one it cannot resolve.

```ts
const response = resolveResponse(operation.responses['200'], result.value)
if (!response.ok) throw new Error(response.error)
response.value.content // the media types of the response the reference names
```

## Read-only and write-only properties

A required property marked `readOnly` may be left out of a request, and one marked `writeOnly` out of a response: `required` "will take effect on the response only", or on the request only (OpenAPI 3.0.3, Schema Object). OpenAPI 3.1 leaves the check to the tool, and a 3.1 document is read the same way.

A component that this changes keeps its declaration, and has one more for each direction that reads it otherwise. So has every component that refers to it.

```yaml
Pet:
  type: object
  required: [id, name, draft]
  properties:
    id: { type: integer, readOnly: true }
    name: { type: string }
    draft: { type: string, writeOnly: true }
```

| declaration         | requires              | read by                                                         |
| ------------------- | --------------------- | --------------------------------------------------------------- |
| `PetSchema`         | `id`, `name`, `draft` | the entries of `components.headers` and `components.mediaTypes` |
| `PetRequestSchema`  | `name`, `draft`       | a `requestBody` and a parameter                                 |
| `PetResponseSchema` | `id`, `name`          | a response and its headers                                      |

With `exportTypes` the types are `PetRequest` and `PetResponse`. A document that has a `PetRequest` of its own keeps it, and the one for a request is `PetRequest2`. An inline schema is written for its direction where it stands.

Only `required` changes. A property that is sent anyway is taken and checked, as the specification only says that it should not be sent. A mark counts on the property's own schema, on a component it refers to and in an `allOf` member. An `anyOf` or `oneOf` alternative goes by its own marks, and `not`, `if` and `dependentRequired` stay as they are written.

`makeSchemaReplacements` does this for what is under a `requestBody`, `parameters` or `responses` key, and for its whole value when the `slot` it is given has a direction (`request-content`, `parameter`, `response-content`). A host that calls `toExpression` itself passes the schema through `directionSchema` first:

```ts
const schema = directionSchema(media.schema, 'request', components.schemas)
schema // { $ref: '#/components/schemas/PetRequest' } for a reference to Pet
adapter.toExpression(schema) // PetRequestSchema
```

A host that gathers the parameters of one location into one object does this to the schema of each parameter, not to the object: its `required` names the parameters that have to be sent, whatever their schemas are marked. A host that writes the imports takes the names from `makeSchemaDeclarations` (`varName`), as `makeSchemaIdentifiers` holds the keys of the document alone.

## Component schemas

`makeSchemasCode` emits one file: the library import and every `components.schemas` declaration, in
dependency order. `makeSchemaDeclarations` returns the same declarations one by one (`name`,
`varName`, `typeName`, `fileName`, `importLine`, `code`) so a host can split a file per schema, and
import the type of each under its `typeName`.

A component is declared as `export const <Key>Schema`, and with `exportTypes` its type is
exported under the key: `export type User=z.infer<typeof UserSchema>`, and `UserParams`,
`UserHeader`, `UserMediaType` beside `UserParamsSchema`, `UserHeaderSchema`,
`UserMediaTypeSchema`. A key the library's import takes gets `Type` after it (`CompileType` in
TypeBox), and so does a key that names a global type of TypeScript's ECMAScript library, or one of
the web platform's that a browser and Node.js both declare, which the type would hide in the module
(`RecordType`, `ErrorType`, `ResponseType`, `EventType`), and a schema key that another schema's
constant is named (`FooSchemaType` beside `Foo`'s `FooSchema`), with a number when that name is
taken too. Given the document's `components` in its options, as `makeSchemasCode` passes them, a
schema key that the constant of another kind spells gets `Type` too (`ErrorResponseType` beside
the response `Error`'s `ErrorResponse`, `UserParamsSchemaType` beside the parameter `User`'s
`UserParamsSchema`), so a host that writes each kind to a module of its own can re-export them
together. A schema key that spells a parameter's, a header's or a media type's constant without its
`Schema` (`UserParams` beside the parameter `User`) gives the schema that same constant, and the
two clash: name one of them otherwise in the document. Neither is renamed, as a reference to
either one is named from its key (`resolveOpenAPIRef` gives `UserParamsSchema` for both
`#/components/schemas/UserParams` and `#/components/parameters/User`).

Recursive `$ref` cycles write the type out so the const can be annotated (`z.ZodType<Node>`,
`v.GenericSchema<Node>`, `Schema.Codec<Node, unknown>`), under the key's name: with
`exportTypes` it is the type exported (`export type Node={…}`). The Effect annotation leaves the
encoded side free and the services `never`, so the declaration still decodes and passes to
`Schema.toStandardSchemaV1`. Nullable enums, literals, references and schema combinations keep
`null` in the helper type, including when they appear inside a recursive property. That helper matches what the library
infers — `| undefined` on Valibot optionals, `readonly` arrays on Effect — so it
type-checks under `exactOptionalPropertyTypes`. ArkType cycles become
`scope({...}).export().Member`; that declaration's `importLine` is then
`import { type, scope } from 'arktype'`. An Effect declaration's `importLine` names every
`effect` module its code uses (`Effect` for a decoding default, `SchemaTransformation` for an
int64 decode). A comment schema-truth puts above a declaration, such as TypeBox's marker for a
`not` it cannot enforce, is written above `export const`. `schemaImportLine` is the same
function `makeSchemasCode` uses when the declarations stay in one file.

A recursive Valibot component that references another schema keeps separate input and output
helpers. A field supplied by a default on the referenced schema can be omitted from the
input and is present in the parsed output, also inside a recursive child.

Every other component kind has the same split: `make<Kind>Declarations` returns `{ name,
varName, fileName, code }` with no import line, and `make<Kind>Code` joins those bodies.
`makeMediaTypesCode` covers `components.mediaTypes`. `makeSchemaIdentifiers` is the collision
map (`user` / `User` → `User` / `User2`); `$ref`s resolve through it, so a later collider is
`User2Schema`.

`makeParametersCode` reads every parameter as text: `query`, `path`, `header` and `cookie`
values are coerced, and the parameter's `style`, `explode` and `allowEmptyValue` decide how the
text is split (`form` with `explode: false` reads `1,2,3`, `deepObject` gathers `filter[key]`).
`toExpression(schema, paramIn, { style, explode, allowEmptyValue })` takes the same options, and
`isParamStyle` narrows a free-form `style` to one it reads. TypeBox ignores the three options.
A host that gathers the parameters of one location into one object gives each property its own
in `properties`: `toExpression(query, 'query', { properties: { filter: { contentType:
'application/json' } } })` parses `filter` as JSON before checking it, and reads the other
properties from text. Text that is not JSON is a validation issue. A parameter read as JSON
takes the value of its schema as its input type: a contract client passes `{ q: 'a' }`, and its
transport sends the value as JSON text, a string as `"abc"`, since every string is read as JSON
text. A Zod schema that refers to the one being declared, and an ArkType schema written in a
`scope`, keep `unknown`.

A header or parameter given by `content` is declared from the `schema` of its media type. One
whose media type gives OpenAPI 3.2's `itemSchema` instead is left undeclared: `itemSchema`
describes each item of a sequential media type, and the specification does not say how a header
or parameter's single text splits into items.

A Valibot `integer` / `number` parameter is a pipe that checks the text, then reads it with
`Number`. `@valibot/to-json-schema` documents the input side of a pipe only up to its
`v.transform`, so the pipe carries a `v.metadata({ type, minimum, ... })` that gives the document
the spec's type and bounds back, and a numeric `default` is annotated as the number over the
text `v.optional` holds; the text's `pattern` stays beside them. The pipe also carries the
spec's `format`, `description`, `examples` and `deprecated`. Every other wire pipe that reads
its text through a transform (an array, a nullable parameter, a boolean, a literal, a 64-bit
integer read into a `bigint`, a parameter object) carries `v.metadata(...)` with the spec's own
schema ahead of that transform, after a leading `v.string()` where the pipe starts with one, so the input-side document is complete. `x-` extensions are left
out of that document, `nullable` is written as a `null` type, and a schema with a `$ref` inside
is not annotated. A boolean `default` is annotated as the boolean. An exclusive bound is written as a number, the form of the converter's default
target (draft-07); a target that spells it another way, such as OpenAPI 3.0's boolean
`exclusiveMinimum`, is not followed; in the spec document, a boolean exclusive bound is rewritten as the number.

`wrapSchema(expr, slot)` is slot-aware (`response-content`, `request-content`, `header`,
`parameter`, `media-type`). TypeBox imports from `typebox` and reserves `Compile`. Pass
`{ ref: true }` to `makeSchemaDeclarations` to register the OpenAPI key — TypeBox writes it
into the outermost builder options; the other libraries use an outer wrap.

```ts
import { makeAdapter, makeSchemaDeclarations, makeSchemaIdentifiers } from 'oas-truth'

const identifiers = makeSchemaIdentifiers(schemas)
const declarations = makeSchemaDeclarations(schemas, makeAdapter('arktype'))
// a cyclic file: import { type, scope } from 'arktype' (or just scope when it never calls type)
// a non-cyclic file: import { type } from 'arktype', or '' when it calls neither (a $ref alias)
const declaration = declarations[0]
const source =
  declaration?.importLine === ''
    ? declaration.code
    : `${declaration?.importLine}\n\n${declaration?.code}`
```

In ArkType the members of a cycle share one `scope`. `makeSchemasCode` declares it once,
ahead of its first member, and each member selects its entry (`const ACycle=scope({...}).export()`,
`export const ASchema=ACycle.ASchema`), so a cycle of 13 schemas is built once, not 13 times.
A declaration's `code` still builds the scope for that member alone, which a file of its own
needs; the shared form is in its `shared` field (`name`, `container`, `code`) for a host that
writes one module itself.

ArkType builds a large cyclic union slowly, and a union of such unions may not fit in memory.
On the Figma API schemas (a `oneOf` of 26 node schemas, 13 of which hold an array of it), the
shared scope takes about 1 GB and 2.5 s to build with ArkType 2.2.10, and `type.or` of that
union with two more node schemas runs out of memory at 2.5 GB, however it is written.

## Code extensions

Every adapter reads schema-truth's code extensions, in every schema it emits, through
`toExpression`, `toExpressionParts` and `makeSchemaDeclarations` alike. There is nothing to
turn on. Their text is written into the generated code as it stands, so generate only from a
document you trust:

```yaml
Todo:
  type: object
  required: [createdAt]
  properties:
    createdAt:
      type: string
      format: date-time
      x-codec: z.date().transform((date) => date.toISOString())
```

```ts
// makeAdapter('zod')
export const TodoSchema = z.object({ createdAt: z.date().transform((date) => date.toISOString()) })
```

Each extension means what it means in schema-truth:

| extension                                     | targets                                     | what it does                                                                                                                         |
| --------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `x-codec`                                     | Zod, Effect, TypeBox                        | a complete expression that replaces the schema of the node it sits on                                                                |
| `x-transform`                                 | Valibot                                     | a complete schema (`v.pipe(v.date(), v.transform(...))`) replaces the node; a bare `v.transform(...)` action is appended to its pipe |
| `x-morph`                                     | ArkType                                     | a complete type (`type("Date").pipe(...)`) replaces the node; a chain fragment that starts with a dot (`.pipe(...)`) is appended     |
| `x-preprocess`                                | Zod                                         | a complete `z.preprocess(...)` that replaces the schema                                                                              |
| `x-transform`                                 | Zod, Effect                                 | appended to the schema (`.transform((val) => val.trim())`)                                                                           |
| `x-pipe`                                      | Zod, Valibot, Effect, ArkType               | appended to the schema                                                                                                               |
| `x-refine`, `x-check`, `x-filter`, `x-narrow` | Zod, Valibot, Effect, ArkType in that order | a check appended to the schema                                                                                                       |

The extension that replaces a node is named after the library's own concept. Zod, Effect and
TypeBox have a codec; Valibot and ArkType do not, so theirs is a transform and a morph:

```yaml
x-codec: z.date().transform((date) => date.toISOString()) # zod
x-transform: v.pipe(v.date(), v.transform((date) => date.toISOString())) # valibot
x-morph: type("Date").pipe((date) => date.toISOString()) # arktype
x-codec: Codec(Type.String()).Decode((text) => new Date(text)).Encode((date) => date.toISOString()) # typebox
```

A host that takes no code from the documents it reads turns them off, for every schema the
adapter emits. Their keys are then ignored, as they are in schema-truth by default:

```ts
const adapter = makeAdapter('zod', { unsafeCodeExtensions: false })
```

With them on, do not generate from a document from outside your trust boundary, such as one
read from a URL, without checking its `x-*` code extensions first.

## Discriminator values

A `discriminator` member that no `mapping` entry names takes its own discriminator property's `const` / `enum` values before its schema name, as in schema-truth; when that name is already a `mapping` key for another schema, the member keeps no discriminator constraint. Components inside a cycle (ArkType `scope`, TypeBox `Type.Cyclic`) get the same values as the rest, and a scope alias such as `CompoundFilterSchema` is never one of them. This departs from the specification's implicit mapping on purpose, so that documents such as OpenAI's `CompoundFilter` validate as intended.

## License

[MIT](https://github.com/nakita628/truth/blob/main/LICENSE)
