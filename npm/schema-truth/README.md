# Schema Truth

**[schema-truth](https://www.npmjs.com/package/schema-truth)** generates type-safe validation schemas from a [JSON Schema](https://json-schema.org/) or [OpenAPI](https://openapis.org/) document — one CLI per target library, each written in that library's own idiom.

## Installation

```bash
npm install -D schema-truth
```

## Usage

One binary per target library, each taking the same arguments:

```bash
npx schema-truth-zod path/to/input.{json,yaml} -o path/to/output.ts
npx schema-truth-valibot path/to/input.{json,yaml} -o path/to/output.ts
npx schema-truth-effect path/to/input.{json,yaml} -o path/to/output.ts
npx schema-truth-typebox path/to/input.{json,yaml} -o path/to/output.ts
npx schema-truth-arktype path/to/input.{json,yaml} -o path/to/output.ts
npx schema-truth-ajv path/to/input.{json,yaml} -o path/to/output.ts
npx schema-truth-yup path/to/input.{json,yaml} -o path/to/output.ts
```

| Flag             | What it does                                            |
| ---------------- | ------------------------------------------------------- |
| `--output`, `-o` | TypeScript file the generated schema is written to      |
| `--export-type`  | Also export the type inferred from the generated schema |
| `--readonly`     | Generate readonly types                                 |

Run a command with `--help` for the full list.

## Example

input:

```json
{
  "title": "User",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "email": { "type": "string", "format": "email" },
    "age": { "type": "integer", "minimum": 0 }
  },
  "required": ["name", "email"]
}
```

output:

### [Zod](https://zod.dev/)

```ts
import * as z from 'zod'

export const UserSchema = z.object({
  name: z.string(),
  email: z.email(),
  age: z.int().min(0).exactOptional(),
})

export type User = z.infer<typeof UserSchema>
```

### [Valibot](https://valibot.dev/)

```ts
import * as v from 'valibot'

export const UserSchema = v.object({
  name: v.string(),
  email: v.pipe(v.string(), v.email()),
  age: v.exactOptional(v.pipe(v.number(), v.integer(), v.minValue(0))),
})

export type User = v.InferOutput<typeof UserSchema>
```

Valibot's `v.object` / `v.looseObject` / `v.record` accept an array when no required key rules it out (`{ type: 'object' }` takes `[]`), and return a plain object, so only a check ahead of the object could refuse it. That would widen the schema's inferred input type to `unknown`, so it is left as Valibot defines it (#168).

### [Effect Schema](https://effect.website/docs/v4/schema/introduction)

```ts
import { Schema } from 'effect'

export const UserSchema = Schema.Struct({
  name: Schema.String,
  email: Schema.String.check(Schema.isPattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)),
  age: Schema.optionalKey(Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(0))),
})

export type User = typeof UserSchema.Type
```

### [TypeBox](https://github.com/sinclairzx81/typebox)

```ts
import { Type, type Static } from 'typebox'

export const UserSchema = Type.Object({
  name: Type.String(),
  email: Type.String({ format: 'email' }),
  age: Type.Optional(Type.Integer({ minimum: 0 })),
})

export type User = Static<typeof UserSchema>
```

An `int64` / `uint64` body field is a `Type.Integer`, a `number`, while Zod, Valibot, Effect and ArkType read it as a `bigint` everywhere. A parameter read from text is a `Codec` that becomes a `bigint` only through `Value.Decode`; stacks that only run `Value.Check` (Fastify with Ajv, `@hono/typebox-validator`) hand over the text. To compare the two, convert both sides, such as `BigInt(String(body.id)) === BigInt(String(params.id))`. A JSON number past `Number.MAX_SAFE_INTEGER` is already rounded by `JSON.parse`, and the body field is not held to the format's range (#124).

A `default` on an integer with `format: bigint` is left out of the TypeBox output. `Type.BigInt` accepts only a bigint, and a bigint `default` would stop the schema from going through `JSON.stringify` (OpenAPI emission, Fastify route schemas, Ajv), so `Value.Default` does not fill such a field. A parameter read from text (query, path, header, cookie) is a `Type.String`, so it keeps the default as its text.

### [ArkType](https://arktype.io/)

```ts
import { type } from 'arktype'

export const UserSchema = type({
  name: 'string',
  email: 'string.email',
  'age?': 'number.integer >= 0',
})

export type User = typeof UserSchema.infer
```

ArkType reads a declared key through the prototype chain, so an optional property named like an `Object.prototype` member (`toString`, `valueOf`, `constructor`, ...) is declared `unknown` and checked in a narrow only when it is an own key. Its inferred type is `unknown`, and a transform on it (an int64 bigint, a default) does not run.

With the `readonly` option or an `x-readonly`, a definition or a root that reaches itself (a tree, a linked list) is left mutable, and its `x-brand` is left out: inside a scope a readonly or branded object is a thunk, and the thunk of a recursive schema resolves itself without end. `.readonly()` and `.brand()` change the inferred type only, so what the schema accepts is the same.

A required property of such a name keeps its type and its transforms. When the key is missing, the object is refused, but for the inherited member's type (`toString must be a string (was an object)`) rather than as a missing key: declaring the key `unknown` to report it as missing would lose its inferred type and its transforms, which matter more than the wording of one message.

### [Ajv](https://ajv.js.org/)

```ts
import Ajv from 'ajv'
import addFormats from 'ajv-formats'

const ajv = new Ajv()
addFormats(ajv)

export const schema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    email: { type: 'string', format: 'email' },
    age: { type: 'integer', minimum: 0 },
  },
  required: ['name', 'email'],
}

export const validate = ajv.compile(schema)
```

### [Yup](https://github.com/jquense/yup)

```ts
import * as yup from 'yup'

export const User = yup.object({
  name: yup.string().required(),
  email: yup.string().email().required(),
  age: yup.number().integer().min(0),
})
```

## Names, definitions and recursion

In the Zod, Valibot, Effect Schema, TypeBox and ArkType output, a schema is the `const` `<Name>Schema` and its type is `<Name>`, read from the `title` (`User` gives `UserSchema` and `User`; a title that already ends in `Schema` is not given it twice). A document without a title is `Schema`, and `Schema_` in Effect, where `Schema` is the import.

Each `$defs` / `definitions` entry is a `const` of its own (`AddressSchema`), declared ahead of what refers to it, and read by its name. An entry whose name gives the `const` of the root or of another entry has `Schema` after it once more: under the title `OrderSchema`, the entry `Order` is `OrderSchemaSchema`. A reference to one declared after it, as in a cycle, is read in the library's own form: a getter in Zod, `v.lazy` in Valibot and `Schema.suspend` in Effect. Only a `const` such a reference joins carries a type, written out under the name the module exports for it:

```ts
import * as z from 'zod'

const OwnerSchema = z.object({ id: z.string().exactOptional() })

export const CategorySchema = z.object({
  name: z.string(),
  parent: OwnerSchema.exactOptional(),
  get children() {
    return z.array(CategorySchema).exactOptional()
  },
})

export type Category = z.infer<typeof CategorySchema>
```

```ts
import * as v from 'valibot'

const OwnerSchema = v.object({ id: v.exactOptional(v.string()) })

export type Category = {
  name: string
  parent?: v.InferOutput<typeof OwnerSchema>
  children?: Category[]
}

export const CategorySchema: v.GenericSchema<unknown, Category> = v.object({
  name: v.string(),
  parent: v.exactOptional(OwnerSchema),
  children: v.exactOptional(v.array(v.lazy(() => CategorySchema))),
})
```

TypeBox writes a cycle as one `Type.Cyclic`, and ArkType writes the definitions as one `scope`.

## Known limitations

These follow from how the target libraries work, and are left as they are on purpose:

- **Two linter rules report what the schema itself holds.** The generated code passes oxlint's default rules (the `correctness` category, type-aware) except where the text comes from the document: `unicorn/no-thenable` reports the JSON Schema keyword `then` in TypeBox's options, and `no-control-regex` reports a control character your own `pattern` holds. Turn the two rules off for the generated files if you lint them.
- **A `default` counts as sent for conditional keywords in Zod, Valibot, Effect and ArkType.** `dependentSchemas`, `dependentRequired` and `if` / `then` / `else` are checked on the parsed value, which already holds each property's `default`. So with `properties.a = { default: 0 }`, a `dependentSchemas.a` branch also applies to `{}`. JSON Schema reads `default` only as an annotation (#141).
- **Keys named like `Object.prototype` internals.** Zod and Valibot leave a `__proto__` key out of what their objects read. In these two targets a property named `__proto__` is therefore not checked, `required` does not ask for it, `dependentRequired` and `dependentSchemas` do not wait on it, and Valibot's types and output leave it out; a `oneOf` discriminated on it is told apart by its members' shapes. Yup and Ajv never read it as an own key either, so a check that names it can give the wrong answer there. Any other name (`constructor`, `toString`, `valueOf`, ...) is read as the key the value sent (#281, #314). Valibot also strips an undeclared `constructor` and `prototype`, unless `required`, `dependentRequired` or `dependentSchemas` names it. So in Valibot and Zod, a check that counts or reads the keys after the object (`propertyNames`, `patternProperties`, `minProperties` / `maxProperties`, and a closed object's key check beside `patternProperties` or a conditional branch) never sees a stripped key: in Valibot, `propertyNames: { enum: [] }` accepts `{"constructor":1}`. A plain closed object (`v.strictObject` / `z.strictObject`) still refuses it. Reading the raw input ahead of the object would turn it into a pipe that `z.discriminatedUnion` / `v.variant` cannot read. ArkType, Effect and TypeBox check these as own keys (#248, #130).
- **Beside `allOf`, `anyOf` or `oneOf`, the values `additionalProperties`, `unevaluatedProperties` and `patternProperties` hold are checked, not decoded.** The key check reads the input ahead of the members, so such a value comes out as it was sent: a default is not filled and an int64 is not read into a bigint. When the node or the combinator transforms a value, the combinator alone parses the input, and the keys it does not declare are not in the output (#261, #333). A refused key is reported at its path.
- **An `unevaluatedItems` beside a member that may evaluate an element is not checked.** What it holds depends on the elements that the members of an `allOf`, `anyOf` or `oneOf` beside it evaluate, through `items`, `prefixItems`, `contains`, `unevaluatedItems` or a `$ref`. No generator works that out, so such an `unevaluatedItems` is left unchecked, rather than held to the elements a member evaluated. Beside members that evaluate no element, it holds every element the array's own keywords leave (#640).
- **`uniqueItems` compares the elements as they were sent.** Two elements are duplicates when they are equal JSON values: arrays in order, objects in any key order. Where reading an element may change it (an object whose undeclared keys the target drops or whose `default` it fills in), Zod, Valibot and Effect compare the elements before the array reads them. So `[{}, {"qty": 1}]` passes when `qty` defaults to `1`, and its output holds two equal elements. The input type of such an array is `unknown` in Zod and Valibot, and `readonly unknown[]` in Effect (#641).
- **On the string wire, a type beside `oneOf` or `anyOf`, or an `anyOf` beside a `oneOf`, is not applied with it.** A query, header, path or cookie parameter is read from text, and each member of the `allOf` below would read that text on its own. Two values read from one text do not merge: Zod's intersection throws, and ArkType refuses an intersection of two morphs. Such a parameter is read as its union, and the type's keywords are not checked (#622).
- **ArkType and TypeBox report a missing key with their own message.** `x-required-message` is the message of a required key left out of its object, and Zod, Valibot and Effect report it there. ArkType reports a missing key from the object's node for that key, which takes a message only from its own metadata. The object literal gives that node none, and `.configure(meta, selector)` selects nodes by their structure, so it would reach the same key in every other object that holds it. TypeBox builds each error message from its locale, which never reads the schema. It runs a `Type.Refine` on an object only once the object's other keywords pass, so a refinement never sees a missing key (#637).
- **Zod counts `minLength` / `maxLength` in characters from 4.5 on.** The Zod output is `.min(n)` / `.max(n)` / `.length(n)`, which count code points, as JSON Schema does, in `zod@>=4.5`. An older Zod 4 counts UTF-16 units there, so `maxLength: 1` refuses `"😀"` (#296, #588).
- **ArkType checks some values without transforming them.** Where ArkType checks a value in a `.narrow(...)` with `.allows`, its transforms and defaults do not run, and its static type is wider. This is the case for:
  - the values that `patternProperties`, an `unevaluatedProperties` or `additionalProperties` schema, `dependentSchemas` and `if` / `then` / `else` hold an object to;
  - beside an `allOf`, a `patternProperties` pattern that needs the `u` flag or a rewritten escape (ArkType compiles a regex key with no flags), and the `unevaluatedProperties` member when such a pattern is evaluated, or when two or more patterns are evaluated and one of them refers back to a group or names one. Such a narrow reports the first refused key against the value type, not the nested path (#268);
  - the elements after `prefixItems` beside `contains` when `contains` or the rest schema transforms its input, since ArkType refuses such a union: the tail is checked but not transformed, and is typed `unknown[]` (#154);
  - an optional property named like an `Object.prototype` member (see [ArkType](#arktype) above).
- **ArkType may not check a member of two cyclic unions.** ArkType 2.2.10 resolves a scope's entries in the order they are written, and when it comes to a cyclic union through one of its members, it does not check what the later members hold the union to (a tree node's `children`). A union that its own members reach again is therefore written ahead of the other entries, which makes one such union right. When two cyclic unions share members, no order does: some member's nested values may pass unchecked (#559).
- **ArkType leaves `default` out.** A missing property stays missing, where Zod, Valibot and Effect fill it in. JSON Schema reads `default` as an annotation with no validity guarantee, and ArkType's own default (`"number = 1"`) does not fit one, in two ways that both stop the generated module from loading. ArkType checks a default against its type where the type is defined and throws when the type refuses it, as `{ type: 'integer', minimum: 5, default: 1 }` does. And a default is a morph: ArkType refuses a union of a type that includes a morph with a member whose input overlaps, so an object with a default could not be a member of an `anyOf` / `oneOf` of objects, anywhere it is referenced from (#414). Fill the defaults in after parsing.

## Keywords beside a `$ref`

The keywords written beside a `$ref` apply together with the schema it names, as JSON Schema 2019-09 and later and OpenAPI 3.1 read them: `{ "$ref": "#/$defs/Tags", "type": "array", "minItems": 1 }` is `allOf: [{ "$ref": "#/$defs/Tags" }, { "type": "array", "minItems": 1 }]`. OpenAPI 3.0 and draft-07 ignore such keywords; a generator is not told the dialect, so the current reading is used for every document. A `type` written alone beside a `$ref` is not read this way, since it only repeats the type of the schema referred to.

## A type beside `oneOf` or `anyOf`

A `type` written beside a `oneOf` or an `anyOf` applies together with it, as JSON Schema reads every keyword of a schema: `{ "type": "array", "minItems": 1, "anyOf": [{ "maxItems": 1 }, { "minItems": 3 }] }` is `allOf: [{ "type": "array", "minItems": 1 }, { "anyOf": [{ "maxItems": 1 }, { "minItems": 3 }] }]`, so `[]` is refused. The Zod, Valibot, Effect, TypeBox and ArkType outputs read it so; Ajv compiles the schema as it is. When the type only repeats what each member already says (`{ "type": "string", "oneOf": [{ "const": "a" }, { "const": "b" }] }`), the union is read alone. An `object` type has a reading of its own, and a list of types with `null` is read as it is written.

A `oneOf` and an `anyOf` written on one schema both apply too, each as a member of its own: `{ "oneOf": [{ "required": ["email"] }, { "required": ["phone"] }], "anyOf": [{ "required": ["first"] }, { "required": ["last"] }] }` is `allOf: [{ "oneOf": ... }, { "anyOf": ... }]`, whichever is written first, so `{ "email": "a" }` is refused (#643). A `type` beside the two is a third member.

## `not` and `if` beside other keywords

A `not` written beside an `allOf`, an `anyOf` or a `oneOf` applies together with it: `{ "anyOf": [{ "type": "string" }, { "type": "number" }], "not": { "const": "a" } }` refuses `"a"`. An `if` / `then` / `else` applies to a value of any type, with or without a `type` beside it: `{ "enum": ["s", "xl"], "if": { "const": "s" }, "then": { "minLength": 2 } }` refuses `"s"` (#723). TypeBox checks both on the value that was sent, so on a parameter it leaves a `not` out beside any type but `string`: the text is not the value read from it (#767).

The `not` holds for the value that was sent, and a combinator may change that value: an object leaves out an undeclared key, and an int64 is read into a bigint. Where it does, the Zod, Valibot, Effect and ArkType outputs check the `not` before the combinator reads the value, so the input type of that schema is `unknown`.

A query, header, path or cookie parameter is read from text, and a `not`, an `if` / `then` / `else`, a `contains` or a `dependentSchemas` checks the value read from it: with `{ "type": "integer", "not": { "type": "integer", "maximum": 2 } }`, `page=1` is refused and `page=3` is accepted (#724). There an `if` with no `type` beside it holds for an object alone.

## Discriminator values

For an OpenAPI `discriminator`, a member that no `mapping` entry names takes the values its own discriminator property is held to (`const`, or the strings of `enum`), and only when it has neither, its schema name. If that schema name is already a `mapping` key for another schema, the member keeps no discriminator constraint at all: the name stays with the schema the explicit entry names. The unconstrained member still accepts that value when the rest of its shape fits, so under `oneOf` a payload that fits both members is rejected where the target library checks exclusivity (Zod's `z.xor`). The specification's implicit mapping always uses the schema name; schema-truth departs from it on purpose, because a document whose member declares `type: { enum: [eq, ne] }` means those values, and the schema name could never match.

## License

Distributed under the MIT License. See [LICENSE](https://github.com/nakita628/truth/blob/main/LICENSE) for more information.
