# schema-truth

## 0.32.0

### Minor Changes

- [#879](https://github.com/nakita628/truth/pull/879) [`a7c83a5`](https://github.com/nakita628/truth/commit/a7c83a5ee24e17b99bdd27120561c21f2605f062) Thanks [@nakita628](https://github.com/nakita628)! - Type the input of a parameter read with a JSON `contentType` as the value of its schema instead of `unknown`, in Zod, Valibot, ArkType and Effect, so a contract client types the parameter (`{ q?: string }`) and its transport sends the value as JSON text. What the schema accepts does not change. A Zod schema on a `$ref` cycle and an ArkType schema written in a `scope` keep `unknown`.

## 0.31.5

### Patch Changes

- [#877](https://github.com/nakita628/truth/pull/877) [`7a59ce4`](https://github.com/nakita628/truth/commit/7a59ce458fa0208d6cacb9c2b772527559e4b786) Thanks [@nakita628](https://github.com/nakita628)! - Read the definitions of a schema whose root has a JSON `contentType` as values inside the JSON document, not as JSON text: `{"name":"abc"}` no longer fails a `$ref` to a string definition, and an integer definition no longer takes the JSON string `"5"`.

## 0.31.4

### Patch Changes

- [#874](https://github.com/nakita628/truth/pull/874) [`c22106f`](https://github.com/nakita628/truth/commit/c22106f633cd1c5b5ac03f53d5b99378ef16ac00) Thanks [@nakita628](https://github.com/nakita628)! - A parameter read with a JSON `contentType` now reports text that is not JSON as an issue (Zod, Valibot, ArkType and Effect) instead of checking the raw text, so a schema that takes strings no longer lets malformed text through.

## 0.31.3

### Patch Changes

- [#870](https://github.com/nakita628/truth/pull/870) [`6a3d0c1`](https://github.com/nakita628/truth/commit/6a3d0c1f38af853f4f15055efe25e48817bfa792) Thanks [@nakita628](https://github.com/nakita628)! - Check a `const` against the `enum` beside it: a `const` the list does not hold (compared as JSON values, so an object's key order does not matter) now takes no value instead of being accepted.

## 0.31.2

### Patch Changes

- [#868](https://github.com/nakita628/truth/pull/868) [`a6787f7`](https://github.com/nakita628/truth/commit/a6787f7c2e15fda3d3c9f78a9afbae619e18a01c) Thanks [@nakita628](https://github.com/nakita628)! - Drop the `enum` and `const` values that `multipleOf` rejects, so `{ "type": "integer", "enum": [1, 2, 3, 4], "multipleOf": 2 }` takes only `2` and `4`, and a `const` that is not a multiple takes no value.

## 0.31.1

### Patch Changes

- [#866](https://github.com/nakita628/truth/pull/866) [`a031740`](https://github.com/nakita628/truth/commit/a0317403d61d9c81e702f70c25f97ce87bef9aa3) Thanks [@nakita628](https://github.com/nakita628)! - Emit `v.strictTuple` for each member of a Valibot array enum, so `[1, 2]` is no longer parsed as an earlier `[1]` member and an array with extra elements is rejected.

## 0.31.0

### Minor Changes

- [#859](https://github.com/nakita628/truth/pull/859) [`f913525`](https://github.com/nakita628/truth/commit/f9135255e7098e633f0ad4f29efba0c55b408175) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** a type named after a global type of the web platform has `Type` after it, as one named after an ECMAScript global does since [#846](https://github.com/nakita628/truth/issues/846). These are the 71 names that both TypeScript's DOM library and Node.js's declarations (`@types/node`) declare, such as `Request`, `Response`, `Headers`, `File`, `Blob`, `URL`, `Event`, `AbortSignal`, `ReadableStream` and `TextEncoder`, and they are exported as `WEB_GLOBAL_TYPE_NAMES`. A schema or component named `Response` exports `ResponseType`, so code a host keeps beside the schemas, such as a request handler, reads the global `Response`. Browser-only DOM types (`Document`, `Element`, `Node`, `Location`, …) keep their names.

## 0.30.0

### Minor Changes

- [#853](https://github.com/nakita628/truth/pull/853) [`92c146d`](https://github.com/nakita628/truth/commit/92c146dc8668fb80bad19b9eb2d93d33a9afeb23) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking (types only):** a keyword checked beside an `allOf`, `anyOf`, `oneOf` or `$ref` (`maximum`, `required`, `minItems`, a `not`, an `if`, …) no longer makes the inferred type `any` in Zod, Valibot and TypeBox. The check is a member of an intersection that says nothing of the value's type, and it was built on `any`, which TypeScript reads `T & any` as. Such a member is now typed `unknown`, and `T & unknown` is `T`: Valibot builds it on `v.unknown()`, TypeBox writes `Type.Unknown` or `Type.Unsafe<unknown>`, and Zod types it `as z.ZodType<unknown>`, since the issues it forwards from an inner schema do not type-check on `z.unknown()`. A union of such members beside a type (`{ type: 'string', oneOf: [{ maxLength: 1 }, { minLength: 3 }] }`) is one too. A member that gives the value a type, or holds code or a brand of its own, is left as it was, and so is an intersection with no member that gives a type. `{ allOf: [{ $ref: '#/components/schemas/Count' }], maximum: 5 }` now infers `number`. Code that relied on the `any` may no longer compile. The checks themselves do not change.

## 0.29.0

### Minor Changes

- [#850](https://github.com/nakita628/truth/pull/850) [`5666672`](https://github.com/nakita628/truth/commit/56666726bf5ac250ebde4a692b4a91b4216deae6) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** a type named after a global type of TypeScript's ECMAScript library (`Record`, `Error`, `Date`, `Object`, …) has `Type` after it (`RecordType`), so it no longer hides the global type in its module. The Valibot code for a key check reads `Record<string,unknown>`, and a schema or component named `Record` gave a module that did not compile. This applies to the type a schema-truth document exports for its root and declares for a recursive definition, and to the type oas-truth exports beside a component (with `exportTypes`) or declares for a cycle. A name another component has already gets a number after it (`RecordType2`). `makeSchemaDeclarations` returns the name of that type as `typeName`, so a host that writes one file per schema imports the type under the name it is exported as.

## 0.28.9

### Patch Changes

- [#848](https://github.com/nakita628/truth/pull/848) [`2b427dd`](https://github.com/nakita628/truth/commit/2b427ddc910b3aa5958df6048c067f5fdf3bfe08) Thanks [@nakita628](https://github.com/nakita628)! - Check a keyword of a number or a string written beside an `anyOf` or a `oneOf` on a value read as
  text (a query, header, path or cookie parameter). The union was read alone there, so
  `{ anyOf: [{ type: 'integer', minimum: 1 }], maximum: 5 }` took `"9"`. Zod, Valibot, ArkType and
  Effect now check the keyword on the value the union reads from the text, as they do beside an
  `allOf`. TypeBox still leaves it out there, as it leaves out a `not` beside a union.

## 0.28.8

### Patch Changes

- [#838](https://github.com/nakita628/truth/pull/838) [`e65ac30`](https://github.com/nakita628/truth/commit/e65ac306435e0d922ae062faf89135f3139493ba) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: write a document whose definition refers to the root as one `Type.Cyclic` map. The
  definition read the root's `const` before it was declared, so the module did not load (`Cannot access
  'AnimalSchema' before initialization`).

## 0.28.7

### Patch Changes

- [#836](https://github.com/nakita628/truth/pull/836) [`d3f33e2`](https://github.com/nakita628/truth/commit/d3f33e2ff7bb61eab7ebdee2ad23939dd6f14a7a) Thanks [@nakita628](https://github.com/nakita628)! - Effect: declare a definition named `Schema` as `SchemaSchema`. The module declared `const Schema`
  beside `import { Schema } from "effect"`, which is a syntax error.

## 0.28.6

### Patch Changes

- [#834](https://github.com/nakita628/truth/pull/834) [`3d87b61`](https://github.com/nakita628/truth/commit/3d87b61b6b65fd3ef1e39955a80d4cb659bd198f) Thanks [@nakita628](https://github.com/nakita628)! - Read `~1` and `~0` in a `$ref` as `/` and `~` (RFC 6901). `#/$defs/pets~1dog` names the definition
  `pets/dog`, but the generated code named a `Pets1dogSchema` that nothing declares, so it did not load.

## 0.28.5

### Patch Changes

- [#832](https://github.com/nakita628/truth/pull/832) [`c043305`](https://github.com/nakita628/truth/commit/c043305f4123d7c60dcac463826b9f83330bd8ea) Thanks [@nakita628](https://github.com/nakita628)! - Name a definition or a `title` that is no identifier so that the generated code parses. `user-name`
  gave `const User-nameSchema` and `404` gave `const 404Schema`, which the CLI refused as a syntax
  error. They are `UserNameSchema` and `_404Schema` now, as they were with the `openapi` option.

## 0.28.4

### Patch Changes

- [#830](https://github.com/nakita628/truth/pull/830) [`2e5850d`](https://github.com/nakita628/truth/commit/2e5850d2f32fbe510e56e32182208d1370da9a4c) Thanks [@nakita628](https://github.com/nakita628)! - Keep a string of the input inside its string literal in the generated code. In an `enum`, a
  discriminator name or an `x-brand`, a quote, a line break or a backslash at the end closed the
  literal early, and the rest of the string was read as code. A `pattern` with a class that is never
  closed did the same, and is written as `new globalThis.RegExp(...)`, which reports the mistake. An
  `x-uuidVersion` other than `v1` to `v8` is left out.

  TypeBox: a definition that is the boolean schema `false` is declared as `Type.Never()` in a document
  with a cycle. It was left out, with its name in a comment that a line break in the name ended.

## 0.28.3

### Patch Changes

- [#825](https://github.com/nakita628/truth/pull/825) [`5ec8e33`](https://github.com/nakita628/truth/commit/5ec8e33e663f5f14af276d642a775e24bebee4c8) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: a parameter schema that no value matches (`{ not: {} }`) no longer carries the comment that its `not` is not enforced. It is written as `Type.Never()`, which refuses every value.

## 0.28.2

### Patch Changes

- [#820](https://github.com/nakita628/truth/pull/820) [`e95d923`](https://github.com/nakita628/truth/commit/e95d92324196af471ad13dec04bf8c0224337e23) Thanks [@nakita628](https://github.com/nakita628)! - Effect: an `allOf` member that asks for a key, counts the keys or checks their names reads the object as it was sent. `{"allOf":[{"type":"object","properties":{"name":{"type":"string"}}},{"required":["code"]}]}` refused every object with a `code`, and a `maxProperties` or a `propertyNames` let an undeclared key through. A key asked for is part of the decoded object.

## 0.28.1

### Patch Changes

- [#819](https://github.com/nakita628/truth/pull/819) [`202ffcf`](https://github.com/nakita628/truth/commit/202ffcf555c62258de092dd515797bbb7b9f6ea8) Thanks [@nakita628](https://github.com/nakita628)! - A key that only an `allOf` member asks for, in a `required` or a `dependentRequired`, stays in the parsed object beside an `int64` property. Since 0.27.16 Zod, Valibot and Effect left it out, so `{"code":"abc"}` was accepted and given back as `{}`. TypeBox refused it.

## 0.28.0

### Minor Changes

- [#817](https://github.com/nakita628/truth/pull/817) [`e33a0f5`](https://github.com/nakita628/truth/commit/e33a0f5080ad43e457e878c15ec38c0573d577ef) Thanks [@nakita628](https://github.com/nakita628)! - Zod: a keyword checked outside its own type reports Zod's own issue in place of `custom`, so its message says what is wrong, in the locale that is set. These are `minLength`, `maxLength`, `pattern`, `minimum`, `maximum`, `multipleOf`, `minItems`, `maxItems`, `minProperties` and `maxProperties` with no `type`, beside a `$ref` or in an `allOf`, and the size of an object or a tuple. **Breaking** for code that reads `issue.code`: it is now `too_small`, `too_big`, `invalid_format` or `not_multiple_of`, and an issue inside a list or an object has its path. A failure with an `x-*-message` for it is reported as before.

## 0.27.22

### Patch Changes

- [#812](https://github.com/nakita628/truth/pull/812) [`72dc3cc`](https://github.com/nakita628/truth/commit/72dc3cc01fc8dacc255738ab8b97e26f012183e9) Thanks [@nakita628](https://github.com/nakita628)! - Zod: the formats `creditCard`, `iban` and `currencyCode` are `z.creditCard()`, `z.iban()` and `z.currencyCode()`, so a wrong value is reported in Zod's words. A card number with spaces or hyphens between its digits is accepted, as in the Valibot output.

## 0.27.21

### Patch Changes

- [#811](https://github.com/nakita628/truth/pull/811) [`391d398`](https://github.com/nakita628/truth/commit/391d398739cb599eda88383e6a3fc2ce49a7abc5) Thanks [@nakita628](https://github.com/nakita628)! - An `x-items-message` on a tuple is reported for an element past `items: false` and for one that fails the `items` schema, and an `x-unevaluatedItems-message` likewise. `x-error-message` is their fallback for an element past the end, and is reported in Valibot and Effect for a value that is not an array. In Valibot and Effect the input type of a tuple with such a message is `unknown`.

## 0.27.20

### Patch Changes

- [#809](https://github.com/nakita628/truth/pull/809) [`62cfca3`](https://github.com/nakita628/truth/commit/62cfca338921e31946df68b293d957c1dcb6f590) Thanks [@nakita628](https://github.com/nakita628)! - An `x-error-message` on an object is reported for a value that is not an object, and for `minProperties`, `maxProperties`, `propertyNames`, `patternProperties`, an unknown key and an `if` that have no message of their own. So is one on a list of types in Zod, Valibot and Effect, and on an array or a nullable schema in Effect. In Valibot a missing key takes it too, as Valibot reports that key with the message of the object.

## 0.27.19

### Patch Changes

- [#807](https://github.com/nakita628/truth/pull/807) [`71c5b9b`](https://github.com/nakita628/truth/commit/71c5b9bdcc9dcedceaf21865788863d6939997d9) Thanks [@nakita628](https://github.com/nakita628)! - Zod: a key that `unevaluatedProperties: false` beside an `allOf`, `anyOf` or `oneOf` refuses is reported as `unrecognized_keys` with its `keys`, in the locale Zod is set to. It was a `custom` issue with an English sentence.

## 0.27.18

### Patch Changes

- [#805](https://github.com/nakita628/truth/pull/805) [`7905039`](https://github.com/nakita628/truth/commit/7905039d8aa92e59b8bbab2a20fbc805b5ab2025) Thanks [@nakita628](https://github.com/nakita628)! - An object with an `int64` property, or another value that is read into a different one, beside an `allOf`, `anyOf` or `oneOf` keeps the keys of both sides in its result. Zod, Valibot and Effect left out the keys of the object, and ArkType gave the number as it was sent. Effect: an `allOf` of an object and a union of objects takes the keys the union declares, which it refused as missing or left out.

## 0.27.17

### Patch Changes

- [#803](https://github.com/nakita628/truth/pull/803) [`fd0da11`](https://github.com/nakita628/truth/commit/fd0da11f1536dfaa28e248dc4dfdd78d802b96fb) Thanks [@nakita628](https://github.com/nakita628)! - An object `default` beside an `allOf`, `anyOf` or `oneOf` keeps the keys every part of the schema declares, and so does one on an `allOf` of objects. Only the keys of one part were kept, so the output had a type error or the default was left out. A default that lacks a key one of the parts requires is dropped.

## 0.27.16

### Patch Changes

- [#801](https://github.com/nakita628/truth/pull/801) [`0a770ca`](https://github.com/nakita628/truth/commit/0a770ca72c82b3b98ed9d0a6147363aca51ab09f) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot: an `allOf` of an object with an `int64` property and a member that only checks the object, such as `required` alone, takes a valid value. Zod threw from `safeParse`, and Valibot refused it. In Effect a member that counts or names undeclared keys sees them.

## 0.27.15

### Patch Changes

- [#797](https://github.com/nakita628/truth/pull/797) [`aea5284`](https://github.com/nakita628/truth/commit/aea5284b81a95a9df6d0be82921bca00d46d2fd4) Thanks [@nakita628](https://github.com/nakita628)! - Zod: an `x-required-message`, an `x-additionalProperties-message` or an `x-unevaluatedProperties-message` written as an arrow function is applied to the issue, and so is an `x-error-message` beside one. The source text of the function was reported.

## 0.27.14

### Patch Changes

- [#796](https://github.com/nakita628/truth/pull/796) [`530e7f6`](https://github.com/nakita628/truth/commit/530e7f65f8461e037e1fd0226f00704d1bfb396f) Thanks [@nakita628](https://github.com/nakita628)! - An `x-normalize` that is not `NFC`, `NFD`, `NFKC` or `NFKD` is left out. The generated schema threw for every value, or did not load.

- [#794](https://github.com/nakita628/truth/pull/794) [`25b7031`](https://github.com/nakita628/truth/commit/25b7031299ae2287fd77e630a8e6a7523c4b0207) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, ArkType: a `pattern` with a `.`, a negated class, `\S`, `\W` or `\D` reads a character above U+FFFF, such as an emoji, as one character and not as two.

## 0.27.13

### Patch Changes

- [#793](https://github.com/nakita628/truth/pull/793) [`e0b97cf`](https://github.com/nakita628/truth/commit/e0b97cf1013a78aacf382a0f7af7ba8c7b15c7ec) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: a `pattern` with an inline flag such as `(?i)`, or with an escape that the `u` flag refuses such as `\-`, is written so that TypeBox can compile it. The check threw for every value.

## 0.27.12

### Patch Changes

- [#791](https://github.com/nakita628/truth/pull/791) [`a9b3b03`](https://github.com/nakita628/truth/commit/a9b3b03e4d2402ea5131dc13d7c6de73a9b060d2) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox, ArkType: a value of a `const` or an `enum` that a keyword beside it refuses, such as `{}` beside `required`, is refused. The keywords were left out.

## 0.27.11

### Patch Changes

- [#789](https://github.com/nakita628/truth/pull/789) [`427bd33`](https://github.com/nakita628/truth/commit/427bd3318e8808155bc4756cd5a59de5e8508f34) Thanks [@nakita628](https://github.com/nakita628)! - Effect: an object with no properties is `Schema.Record(Schema.String, Schema.Unknown)`, which refuses a string, a number, a boolean and an array. It was `Schema.Struct({})`, which takes them.

## 0.27.10

### Patch Changes

- [#787](https://github.com/nakita628/truth/pull/787) [`4718b36`](https://github.com/nakita628/truth/commit/4718b368976b952e087cb52739c42cc5b42f1732) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox: a `type: object` holds beside an `allOf`, an `anyOf` or a `oneOf` whose members take other values, such as `required` alone. `null`, a string and an array were accepted.

## 0.27.9

### Patch Changes

- [#786](https://github.com/nakita628/truth/pull/786) [`0278e0c`](https://github.com/nakita628/truth/commit/0278e0cbced59860f000f43c8a3ca28c3f059a0e) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: an object with `additionalProperties: true` and no properties is `Type.Record(Type.String(), Type.Any())`, which refuses a value that is not an object. It was `Type.Any()`.

## 0.27.8

### Patch Changes

- [#783](https://github.com/nakita628/truth/pull/783) [`2a9480f`](https://github.com/nakita628/truth/commit/2a9480fd3862d0984991ab8e23740b6ba13d211e) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox, ArkType: a `const` or an `enum` that holds an object or an array is compared by content, inside a `not` too. Any value was accepted.

- [#784](https://github.com/nakita628/truth/pull/784) [`41f5981`](https://github.com/nakita628/truth/commit/41f5981d046d2eb6385c3a34a9e58d8db401d8de) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox, ArkType: on a schema with no `type`, the keywords of a list, a string or a number are checked beside those of an object, such as `items` beside `required`. They were left out.

## 0.27.7

### Patch Changes

- [#756](https://github.com/nakita628/truth/pull/756) [`a7ae697`](https://github.com/nakita628/truth/commit/a7ae697b4630483f16d3b0bcf388ff314b07ad06) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a `not` that is only a `$ref` is checked. It was left out, so `{ "type": "string", "not": { "$ref": "#/$defs/Reserved" } }` took what `Reserved` takes.

- [#781](https://github.com/nakita628/truth/pull/781) [`ed667c3`](https://github.com/nakita628/truth/commit/ed667c30b020512d6b727ace9276740430d12c60) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox, ArkType: a `const`, an `enum`, and a keyword of a list, a string or a number with no `type`, are checked beside an `allOf`, an `anyOf` or a `oneOf`. They were left out.

- [#779](https://github.com/nakita628/truth/pull/779) [`0a210ad`](https://github.com/nakita628/truth/commit/0a210ad39936094bc8b10e16b32d03be1a295a42) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: a `not` is checked on the value that was sent. It was left out, under a comment that said TypeBox cannot check it. On a parameter it is checked beside `type: string` alone, and the comment says so.

## 0.27.6

### Patch Changes

- [#722](https://github.com/nakita628/truth/pull/722) [`519887d`](https://github.com/nakita628/truth/commit/519887df7863fdc673488ef30e2f9e31237302f0) Thanks [@nakita628](https://github.com/nakita628)! - Generate ArkType modules that type-check and load when a `not` or an `if` holds a `$ref`. TypeScript reported that `$` "implicitly has type 'any'" for such a `not`, and beside `nullable`, a quoted `const` or a longer `enum` either keyword threw `Cannot access '$' before initialization` on import. A list or an object with `x-brand` or `x-readonly` type-checks beside either keyword as well.

- [#776](https://github.com/nakita628/truth/pull/776) [`26a5eac`](https://github.com/nakita628/truth/commit/26a5eacf9b563356673a0dfcf90de5884cbe7a2e) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox, ArkType: a `const` beside a `$ref`, or in an `allOf` member of its own, is checked. It was left out. A `const` or an `enum` beside an `int64`, or beside a number or a boolean read from a parameter, compares the value read. Effect: `const: null` type-checks.

## 0.27.5

### Patch Changes

- [#775](https://github.com/nakita628/truth/pull/775) [`38c4e2c`](https://github.com/nakita628/truth/commit/38c4e2c04ebade978cf58beadbc4fe9d5674e0b7) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox, ArkType: `not: {}` and `not: true` refuse every value. They were left out, so an alternative or a property that no value may meet took any value.

- [#774](https://github.com/nakita628/truth/pull/774) [`895b904`](https://github.com/nakita628/truth/commit/895b904c3ad95efb46d07e4e56cf3c3a028aa25f) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect: `contains`, `minContains` and `maxContains` beside `prefixItems` are checked. TypeBox: `contains`, `minContains` and `maxContains` are written, on any array, for its own check. A list without the element was accepted.

## 0.27.4

### Patch Changes

- [#773](https://github.com/nakita628/truth/pull/773) [`12b9668`](https://github.com/nakita628/truth/commit/12b96684f5f2d2baebe778e3a176360a96132dcf) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect: a `not` on an object sees a key the object does not declare. `{ "type": "object", "properties": { "a": {} }, "not": { "required": ["b"] } }` accepted `{ "b": 1 }`. Such an object keeps its undeclared keys, as one with an `if` does.

## 0.27.3

### Patch Changes

- [#765](https://github.com/nakita628/truth/pull/765) [`5076b27`](https://github.com/nakita628/truth/commit/5076b27990d946417294953c6ecaf3203e34bb72) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, ArkType: a `not`, an `if`, a `contains` and a dependent schema compare an `int64` (`uint64`, `bigint`) as the bigint it is read into. A schema in them that compares numbers, such as `"not": { "maximum": 2 }`, refused every value or none.

- [#766](https://github.com/nakita628/truth/pull/766) [`361612c`](https://github.com/nakita628/truth/commit/361612c1e226b8bd02b8bb840e786ca33268a44b) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, ArkType: a `not` or an `if` that is a member of an `allOf` checks the value read from a query, header, path or cookie parameter. Zod threw an error, Valibot refused valid values, and Effect and ArkType left the condition out.

## 0.27.2

### Patch Changes

- [#759](https://github.com/nakita628/truth/pull/759) [`d05e7c8`](https://github.com/nakita628/truth/commit/d05e7c8e2fcbd1d71a428888276e1b4021f70b96) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a root that refers to itself (`"$ref": "#"`) loads. Without definitions its module threw `ParseError: ... is unresolvable`, and with the `readonly` option, an `x-readonly` or an `x-brand` it overflowed the stack. Like a recursive definition, such a root is left mutable and without its brand; the values it takes are the same.

- [#757](https://github.com/nakita628/truth/pull/757) [`5272fc0`](https://github.com/nakita628/truth/commit/5272fc0e1301b86791cef9773a517021b88d090c) Thanks [@nakita628](https://github.com/nakita628)! - Effect: a `not` that is only a `$ref` is checked. It was left out, so `{ "type": "string", "not": { "$ref": "#/$defs/Reserved" } }` took what `Reserved` takes.

- [#764](https://github.com/nakita628/truth/pull/764) [`c7699f3`](https://github.com/nakita628/truth/commit/c7699f37821950e3cd2055243655c34cf5c3a763) Thanks [@nakita628](https://github.com/nakita628)! - A list of types with `array` or `object` beside another type is the union of them. `{ "type": ["array", "string"] }` was a string only, so every array was refused. TypeBox did so for every list, `["string", "number"]` included; a `default` there is written as the document has it (`5`, no longer `"5"`).

## 0.27.1

### Patch Changes

- [#758](https://github.com/nakita628/truth/pull/758) [`afa6bca`](https://github.com/nakita628/truth/commit/afa6bca79123c7fd291d6d16e5763236867d9dff) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a definition with `x-brand` or `x-readonly` type-checks where another schema refers to it. The module failed with TS7022, and every type of the document was `any`.

- [#755](https://github.com/nakita628/truth/pull/755) [`96e48ff`](https://github.com/nakita628/truth/commit/96e48ffd96670961cb5a51d4a17259e5fc0b0110) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: in a query, header, path or cookie parameter, a `not`, an `if` / `then` / `else`, a `contains` or a `dependentSchemas` checks the value read from the text. Its schema was generated to read text, so Valibot and ArkType took `page=1` for `{ "type": "integer", "not": { "type": "integer", "maximum": 2 } }` and refused valid requests for others. A `not` beside an `allOf`, an `anyOf` or a `oneOf` is checked in a parameter too.

## 0.27.0

### Minor Changes

- [#728](https://github.com/nakita628/truth/pull/728) [`5430ae0`](https://github.com/nakita628/truth/commit/5430ae02f4c1083aa9667e0e9068c46f881f4e4c) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: a `not` beside an `allOf`, an `anyOf` or a `oneOf` is checked. It was left out, so `{ "anyOf": [{ "type": "string" }, { "type": "number" }], "not": { "const": "a" } }` took `"a"`. The `not` holds for the value that was sent. Where the combinator may change that value (an object leaves out an undeclared key, an int64 is read into a bigint), the `not` is checked first and the input type of the schema is `unknown`.

  Zod, Valibot, Effect, TypeBox and ArkType: an `if` / `then` / `else` with no `type` beside it holds for a value of any type. It held for an object alone, so `{ "enum": ["s", "xl"], "if": { "const": "s" }, "then": { "minLength": 2 } }` took `"s"`. Beside a combinator it also reports its `x-if-message`, `x-then-message` or `x-else-message`, which was lost there.

  A query, header, path or cookie parameter is generated as before.

  New export `isInputChecked(schema)`: whether a keyword beside a combinator may be checked on the input before the combinator reads it, which makes the input type `unknown`.

  Zod's `x-catch` and Valibot's `x-fallback` stand in for a value that an `if` / `then` / `else` refuses, too. They were applied before the conditional was checked, so the value was refused.

### Patch Changes

- [#720](https://github.com/nakita628/truth/pull/720) [`8738490`](https://github.com/nakita628/truth/commit/873849095bb5f633d317eaeb956d215df6177337) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox and ArkType: a root keeps what it asserts when its title spells the `const` of one of its definitions. With the title `OrderSchema` (or `Order`) over a required `order` that refers to `#/$defs/Order`, the module was the definition alone, so `{}` and `{ "order": 42 }` passed. The root is now `OrderSchema` and the definition `OrderSchemaSchema`. A definition is still written as the root when the root is a `$ref` to it, says the same, or says nothing but `type: "object"` under its name.

  Three related names are fixed as well. Two definitions that spell one `const` (`user` and `User`) declared `UserSchema` twice, and are now `UserSchema` and `UserSchemaSchema`. Where the root is a `$ref` to a definition, a `#` in another definition names that root, and is no longer read as the definition it stands in. Effect declares the type `Schema_` once, where a definition refers to `#` in a document without a title.

## 0.26.0

### Minor Changes

- [#704](https://github.com/nakita628/truth/pull/704) [`7d57eb4`](https://github.com/nakita628/truth/commit/7d57eb4145d15c92c559a43f65f8fd3c1a37d6ca) Thanks [@nakita628](https://github.com/nakita628)! - **Breaking:** the Zod, Valibot, Effect, TypeBox and ArkType modules name a schema's `const` `<Name>Schema` and its type `<Name>`, and declare no `_Name` types beside them:

  ```ts
  import * as z from 'zod'

  const AddressSchema = z.object({ city: z.string().exactOptional() })

  export const UserSchema = z.object({ name: z.string(), address: AddressSchema.exactOptional() })

  export type User = z.infer<typeof UserSchema>
  ```

  A title or a definition that already ends in `Schema` is not given it twice (`UserSchema` declares `UserSchema` and `User`). A document without a title keeps `Schema` for both, and Effect keeps `Schema_`. Valibot's type is `User`, no longer `UserOutput`.

  A definition refers to another by its `const`, declared ahead of it. A reference to one declared after it, as in a cycle, is read in each library's own form: a getter in Zod, `v.lazy` in Valibot and `Schema.suspend` in Effect. Only a `const` such a reference joins carries a type, written out under the name the module exports for it (`type Node = …` beside `const NodeSchema: v.GenericSchema<unknown, Node>`). A Zod cycle that an object property closes needs none.

## 0.25.0

### Minor Changes

- [#696](https://github.com/nakita628/truth/pull/696) [`d40f9ed`](https://github.com/nakita628/truth/commit/d40f9ed83d2089abd820ad1141387c1362100fcb) Thanks [@nakita628](https://github.com/nakita628)! - `schemaTo<Lib>Parts` and the `SchemaParts` type are removed: `schemaTo<Lib>` is the one document function of a library, and writes its module as before. Nothing generated changes.

### Patch Changes

- [#701](https://github.com/nakita628/truth/pull/701) [`63f0088`](https://github.com/nakita628/truth/commit/63f008887a2d60fc94b6b8f3df7d289cb151a9af) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: the boolean schema `false` as the root carries the `ref` option, as every other root does: `Type.Never({ref:"X"})`.

## 0.24.0

### Minor Changes

- [#695](https://github.com/nakita628/truth/pull/695) [`c5a6f5f`](https://github.com/nakita628/truth/commit/c5a6f5f0cde4596798acde8aa260c4cadb75df33) Thanks [@nakita628](https://github.com/nakita628)! - A `$ref` that writes a definition name percent-encoded (`#/$defs/My%20Pet`, RFC 6901 §6) now names that definition in every reader. Zod, Valibot, Effect, TypeBox and ArkType referenced `My20Pet`, which nothing declares, and the same went for a polymorphic base or a hoisted pointer whose name needs encoding; such a reference was also left out of the order of the declarations and of the search for cycles. A sequence that is no encoding (`100%`, `%ZZ`) is read as it is written, where a discriminator member, an OpenAPI component and a polymorphic base threw `URIError: URI malformed`. New export `safeDecode`.

## 0.23.0

### Minor Changes

- [#694](https://github.com/nakita628/truth/pull/694) [`5efbca0`](https://github.com/nakita628/truth/commit/5efbca05ccb9daeb9dca4385629af3a432850976) Thanks [@nakita628](https://github.com/nakita628)! - New export `analyzeGraph(nodes, edgesOf)`: the strongly connected components of a graph, dependency-first, and the members of each recursive one. The definitions on a `$ref` cycle are found with it, so every one of them is found whatever order the document reads them in. For ArkType that changes two things a document could get one way or the other by the order of its properties: a union its members reach again only through another definition is now always written ahead of the other scope entries, and with `readonly` every definition on a cycle is left out of the readonly thunk.

## 0.22.0

### Minor Changes

- [#693](https://github.com/nakita628/truth/pull/693) [`01046a2`](https://github.com/nakita628/truth/commit/01046a211e9dbcf485b1bd327b2753ff018a7674) Thanks [@nakita628](https://github.com/nakita628)! - `fmt` takes the oxfmt options to format with as a second argument, laid over the defaults (`printWidth: 100`, single quotes, no semicolons): `fmt(code, { semi: true })`.

## 0.21.0

### Minor Changes

- [#687](https://github.com/nakita628/truth/pull/687) [`b012f80`](https://github.com/nakita628/truth/commit/b012f8096b56718a83c6893a7e7a5ee33ef81998) Thanks [@nakita628](https://github.com/nakita628)! - Add `ownValue(table, key)`: what `table` holds under `key` as a member of its own, and `undefined` for any other key, typed as what the table holds. It is the read for a name a document supplies, where `table[name]` answers `constructor` with what every object inherits.

  `NUMBER_RANGES`, `FORMAT_PATTERNS` and `OPENAPI_COMPONENT_SUFFIX_MAP` are written `as const`, so each is typed as the table it is: a member has its literal type, and the first two have no index signature. `NUMBER_RANGES[format]` and `FORMAT_PATTERNS[format]` with a `format` of type `string` no longer compile; read them with `ownValue(NUMBER_RANGES, format)`. The values are the same.

### Patch Changes

- [#687](https://github.com/nakita628/truth/pull/687) [`b012f80`](https://github.com/nakita628/truth/commit/b012f8096b56718a83c6893a7e7a5ee33ef81998) Thanks [@nakita628](https://github.com/nakita628)! - Read a name every object inherits (`constructor`, `toString`, `__proto__`) as a name no table and no document holds. A table and `$defs` were read with `table[name]`, which answers such a name with the inherited member:

  - A string `format`, a `\p{...}` property name in a `pattern` and an `x-emailPattern` named like one: Zod threw `format.replace is not a function`, Valibot and Effect wrote the source text of a built-in function into the schema, and TypeBox wrote `format:undefined`. An integer `format: constructor` wrote a range of `undefined` with Valibot, Effect and ArkType. Each generates what an unknown name generates now.
  - A `$ref` to `#/$defs/constructor` in a document that holds no such definition declared a schema of that name as `z.any()`, with Zod, Valibot, Effect, TypeBox and ArkType. It is left as a reference to any other missing definition is.
  - A document titled `__proto__` that holds `$defs` lost its own schema: the root was written as `z.any()`. It is written as it reads.

  No other schema generates different code.

## 0.20.0

### Minor Changes

- [#686](https://github.com/nakita628/truth/pull/686) [`5283ad0`](https://github.com/nakita628/truth/commit/5283ad0fac850999d32e6820c117c85723e14cd8) Thanks [@nakita628](https://github.com/nakita628)! - Add `schemaToZodParts`, `schemaToValibotParts`, `schemaToEffectParts`, `schemaToTypeboxParts` and `schemaToArktypeParts`, and the `SchemaParts` type they return. Each gives a document as the parts of its module: the comment blocks, the import line, the declarations the root reads, the root's declaration and its expression, and the type export. A caller that lays out a module of its own takes the root's expression and declares it itself, where it had to read it back out of the text `schemaTo<Lib>` returns. `schemaTo<Lib>` joins the same parts, so what it returns is unchanged.

## 0.19.10

### Patch Changes

- [#670](https://github.com/nakita628/truth/pull/670) [`6f4fc0f`](https://github.com/nakita628/truth/commit/6f4fc0f88c7f81613b57175ad282fcac906a44a6) Thanks [@nakita628](https://github.com/nakita628)! - Report a required key's `x-required-message` when the key is missing on the Effect target. A struct reports a missing key with the `messageMissingKey` of the key's annotations, never with a message of the key's schema, so `{}` got `Missing key`. The message is read on the key's schema, on the definition its `$ref` names, or on a member of its `allOf`, as on the Valibot target. ArkType and TypeBox have no message of their own for one key left out, so they keep their own text, and the README says why ([#637](https://github.com/nakita628/truth/issues/637)).

## 0.19.9

### Patch Changes

- [#668](https://github.com/nakita628/truth/pull/668) [`6124f1b`](https://github.com/nakita628/truth/commit/6124f1b2472e22e9ab345ac9b056a03961b8e21d) Thanks [@nakita628](https://github.com/nakita628)! - Keep the `description` of a TypeBox property that references a schema, and what else documents it (`examples`, `deprecated`, `externalDocs`, `readOnly`, `writeOnly`), on a one-member `Type.Intersect`, as a `default` beside a `$ref` already is. A `$ref` with a `description`, and an `allOf` of one member with one, as OpenAPI 3.0 and `@typespec/openapi3` write a documented property of a referenced type, gave the referenced schema alone, so the property's documentation was dropped. The referenced schema stays as it is for its other users. An `x-allOf-message` beside the one member of an `allOf` is kept the same way ([#639](https://github.com/nakita628/truth/issues/639)).

## 0.19.8

### Patch Changes

- [#666](https://github.com/nakita628/truth/pull/666) [`21b72b0`](https://github.com/nakita628/truth/commit/21b72b0684e64f0b3db44add26ab7e9c86c5f297) Thanks [@nakita628](https://github.com/nakita628)! - Hold every element of an array without `items` to its `unevaluatedItems`, and take no element for `items: false`. The Zod, Valibot, Effect and TypeBox outputs read the element as `items` alone, so `[{}]` passed an array whose `unevaluatedItems` requires a `sku`, and `[1]` passed `items: false`. Beside `contains`, an element meets `contains` or `unevaluatedItems`. An `unevaluatedItems` beside a member that may evaluate an element is left unchecked in every target, as it was in all but ArkType, which held the elements that member evaluated too ([#640](https://github.com/nakita628/truth/issues/640)).

## 0.19.7

### Patch Changes

- [#664](https://github.com/nakita628/truth/pull/664) [`40e9157`](https://github.com/nakita628/truth/commit/40e9157fb6af77d9605ee831c2bbd2332c514085) Thanks [@nakita628](https://github.com/nakita628)! - Compare `uniqueItems` elements as JSON values. The Zod, Valibot and ArkType outputs held two equal objects or arrays apart, so a batch with the same line twice passed. Effect compared the elements after its structs dropped undeclared keys, so two lines that differ only in such a key were refused. Elements that reading may change are now compared as they were sent, before the array reads them ([#641](https://github.com/nakita628/truth/issues/641)).

## 0.19.6

### Patch Changes

- [#662](https://github.com/nakita628/truth/pull/662) [`e4d3a80`](https://github.com/nakita628/truth/commit/e4d3a803668fd3d3531d7b6a4b0256afdb7c8b43) Thanks [@nakita628](https://github.com/nakita628)! - Apply a `oneOf` and an `anyOf` written on one schema as two checks: the Zod, Valibot, Effect, TypeBox and ArkType outputs read the `oneOf` alone and dropped the `anyOf`, so `{ "email": "a" }` passed a contact that needs one way to reach it and a name ([#643](https://github.com/nakita628/truth/issues/643)).

## 0.19.5

### Patch Changes

- [#660](https://github.com/nakita628/truth/pull/660) [`be40e46`](https://github.com/nakita628/truth/commit/be40e46a8d144f6bbfe70139f13e0562423f101c) Thanks [@nakita628](https://github.com/nakita628)! - Keep the keywords beside a `not` when no `type` sits among them: `properties`, `required` or an untyped `minLength` there were dropped, and the node was the `not` predicate alone, so `{ "properties": { "name": { "type": "string" } }, "required": ["name"], "not": { "type": "null" } }` took `{}`. Every target now checks them with the predicate; TypeBox, which does not enforce `not`, generates them.

## 0.19.4

### Patch Changes

- [#658](https://github.com/nakita628/truth/pull/658) [`93a871d`](https://github.com/nakita628/truth/commit/93a871d116e8d9661662909f3f23b08666cf119c) Thanks [@nakita628](https://github.com/nakita628)! - Refuse every value for the boolean schema `false`: a property, combinator member or definition that is `false` is emitted as the library's never (`z.never()`, `v.never()`, `Schema.Never`, `Type.Never()`, ArkType `never`, Ajv `false`) instead of any value, and a `false` `if`, `then`, `else` or `contains` is checked instead of dropped. A definition that is a boolean is now declared, so a `$ref` to it resolves. Yup, which has no such schema, keeps `yup.mixed()`.

## 0.19.3

### Patch Changes

- [#635](https://github.com/nakita628/truth/pull/635) [`136daab`](https://github.com/nakita628/truth/commit/136daab222c254b1da4e54405df4c7a86523a57e) Thanks [@nakita628](https://github.com/nakita628)! - Valibot: a required key whose schema is an `allOf` (a `$ref` with a `description` beside it, as OpenAPI 3.0 writes one) reports the `x-required-message` of its members when it is missing.

## 0.19.2

### Patch Changes

- [#627](https://github.com/nakita628/truth/pull/627) [`92c7b17`](https://github.com/nakita628/truth/commit/92c7b17c9a02b06d7cd60937cdbb301b990b1548) Thanks [@nakita628](https://github.com/nakita628)! - Report a required key's `x-required-message` when Valibot finds the key missing. Valibot reports a missing key with the message of the object, never with the message of the key's schema, so the key got Valibot's default message. The object now takes the message of each required key that has one, also through a `$ref`; its other issues keep the message they had.

## 0.19.1

### Patch Changes

- [#628](https://github.com/nakita628/truth/pull/628) [`41fc783`](https://github.com/nakita628/truth/commit/41fc7838838ec3e116a5316ef362183a4074b0fb) Thanks [@nakita628](https://github.com/nakita628)! - A `type` (other than `object`) with its keywords beside a `oneOf` or an `anyOf` applies together with the union in the Zod, Valibot, Effect, TypeBox and ArkType outputs. Only the union was read, so `{ type: 'array', minItems: 1, items: { required: ['sku'] }, anyOf: [{ maxItems: 1 }, { minItems: 3 }] }` took `[]` and `[{}]` ([#622](https://github.com/nakita628/truth/issues/622)). The two are read as the members of an `allOf`, unless the type only repeats what every member says, and a `default` is kept only when both members take it as it is. Effect also reports the message of a member it checks on another member's value. On the string wire such a node is still read as its union.

## 0.19.0

### Minor Changes

- [#623](https://github.com/nakita628/truth/pull/623) [`d63ba14`](https://github.com/nakita628/truth/commit/d63ba1428093705052b7f7b5df69f5a05621d122) Thanks [@nakita628](https://github.com/nakita628)! - Read a property of an object emitted with `paramIn` as the media type the `properties` option gives it: `properties: { filter: { contentType: 'application/json' } }` parses that property's text as JSON before checking it, as `contentType` does for the root, while the other properties are still read from text. A host that gathers the parameters of one location into one object, one of them given by `content`, can now check that one too. oas-truth's `toExpression` takes the `properties` option and hands it on.

## 0.18.0

### Minor Changes

- [#612](https://github.com/nakita628/truth/pull/612) [`9085a2d`](https://github.com/nakita628/truth/commit/9085a2d5261e00494eb29a111618befa8b433a99) Thanks [@nakita628](https://github.com/nakita628)! - Give every target a code extension that replaces the schema of the node it sits on, named after the library's own concept and read only with `unsafeCodeExtensions: true`. Effect Schema and TypeBox read `x-codec`, as Zod does; Valibot and ArkType have no codec, so a complete `x-transform` (`v.pipe(v.date(), v.transform(...))`) and a complete `x-morph` (`type("Date").pipe(...)`) replace the node. A bare `v.transform(...)` action and an ArkType chain fragment that starts with a dot are appended as before. Zod now reads `x-codec` on any node (an object, an array). `schemaToTypebox` takes `unsafeCodeExtensions`, and oas-truth's TypeBox adapter hands it on.

## 0.17.5

### Patch Changes

- [#602](https://github.com/nakita628/truth/pull/602) [`bd4e1ca`](https://github.com/nakita628/truth/commit/bd4e1caafb24bcd5b0fe4befe90ab9ba4c11fa6e) Thanks [@nakita628](https://github.com/nakita628)! - Emit `dependentSchemas` in the TypeBox target. The keyword was left out, so an object that has the key was not held to the schema beside it.

## 0.17.4

### Patch Changes

- [#601](https://github.com/nakita628/truth/pull/601) [`a7fb424`](https://github.com/nakita628/truth/commit/a7fb424b7820086e3cec3c8af7100fd1c24efe68) Thanks [@nakita628](https://github.com/nakita628)! - Leave out of the generated code what a linter reports as unused or redundant: `unknown` in a declared intersection type (`_Tags & unknown` is `_Tags`), in Effect Schema the `unknown` member of a decoded intersection's guard, and the value of an entry loop that reads only the key (Zod, ArkType).

## 0.17.3

### Patch Changes

- [#599](https://github.com/nakita628/truth/pull/599) [`ec932a1`](https://github.com/nakita628/truth/commit/ec932a167eb681645219f3cec14b6aa9e1a72019) Thanks [@nakita628](https://github.com/nakita628)! - Report each library's own error where the generator wrote a sentence. ArkType bounds, divisors and array lengths checked in a narrow fail with ArkType's `min` / `max` / `divisor` / `minLength` / `maxLength` / `exactLength` errors, and a check ArkType has no error for (`contains`, `x-startsWith`, a 64-bit range) is a bare predicate. A key `unevaluatedProperties` refuses is Valibot's `Invalid key: Expected never but received "k"` and Effect Schema's unexpected-key issue. A message the schema gives (`x-*-message`) is reported as before.

## 0.17.2

### Patch Changes

- [#598](https://github.com/nakita628/truth/pull/598) [`a11e730`](https://github.com/nakita628/truth/commit/a11e7307ef720b8fd78bce19cc26f20b37ca6d12) Thanks [@nakita628](https://github.com/nakita628)! - Check `if` / `then` / `else` on a node that is not an object in Zod, Valibot, Effect Schema, ArkType and TypeBox. A conditional on a string, a number or an array was left out, so values the document refuses were accepted.

## 0.17.1

### Patch Changes

- [#597](https://github.com/nakita628/truth/pull/597) [`6fd2443`](https://github.com/nakita628/truth/commit/6fd244316afa1679903a77892118e8658119d882) Thanks [@nakita628](https://github.com/nakita628)! - Read the whole schema under `not` in Zod, Valibot, Effect Schema and ArkType. A `not` with a `type` beside other keywords was read by its `type` alone, so `not: { type: 'string', maxLength: 1 }` refused every string; it now refuses only a string of at most one character. A `not` that holds a keyword without a type (`not: { pattern: '...' }`) and, in Effect Schema and ArkType, a combinator was not checked at all, and now is.

## 0.17.0

### Minor Changes

- [#590](https://github.com/nakita628/truth/pull/590) [`fada38e`](https://github.com/nakita628/truth/commit/fada38ee1603315688f19aca2d8f5eefce3f66b4) Thanks [@nakita628](https://github.com/nakita628)! - Stop spreading a string to count its characters, which `typescript/no-misused-spread` reports in the generated code ([#588](https://github.com/nakita628/truth/issues/588)). Zod output is `.min(n)` / `.max(n)` / `.length(n)` again: Zod counts code points there from 4.5 on, so the generated Zod code now needs `zod@>=4.5` to count `minLength` / `maxLength` as JSON Schema does, and `z.toJSONSchema` reads the bounds back. Effect Schema output is `Schema.isMinCodePoints` / `Schema.isMaxCodePoints` / `Schema.isBetweenCodePoints`. ArkType and the checks of an `allOf` member count with `globalThis.Array.from(value).length`, and an ArkType failure is ArkType's own `minLength` / `maxLength` / `exactLength` error. A length failure therefore reads as each library words it (`must be at least length 2 (was 1)`, `Expected a string with at least 2 code points`) instead of a sentence the generator wrote.

## 0.16.0

### Minor Changes

- [#570](https://github.com/nakita628/truth/pull/570) [`74653d8`](https://github.com/nakita628/truth/commit/74653d83fadd39846847541c933eb21b39ca301b) Thanks [@nakita628](https://github.com/nakita628)! - The Valibot output declares an optional property with `v.exactOptional()` instead of `v.optional()`, as the Zod output does with `.exactOptional()` and the Effect output with `Schema.optionalKey`. JSON has no `undefined`, so an optional property may be left out, not set to `undefined`:

  - `{ age: undefined }` is refused where it used to pass, and the inferred type is `age?: number` instead of `age?: number | undefined`.
  - An object whose properties are all optional is no longer written as `v.partial(v.object({ ... }))`, which wraps every entry in `v.optional()`; each property carries its own `v.exactOptional()`.

  A property with a `default` keeps `v.optional(schema, default)`.

## 0.15.95

### Patch Changes

- [#564](https://github.com/nakita628/truth/pull/564) [`4e357ab`](https://github.com/nakita628/truth/commit/4e357ab1eef27be905c2b4b18b77acf5f5326bfb) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect, TypeBox and ArkType: `$ref: "#"` inside a definition names the document's root, as JSON Schema reads it. It was read as the definition itself, so with `$defs.Branch.properties.children.items = { $ref: "#" }` under a root `oneOf` of `Branch` and `Leaf`, a branch took only branches as children and refused a leaf. The root is now emitted as a declaration the definitions can name (`z.lazy(() => Node)`, `"Node[]"`, `Type.Ref('Node')`). A document whose definitions do not refer to the root is emitted as before.

## 0.15.94

### Patch Changes

- [#562](https://github.com/nakita628/truth/pull/562) [`11d63a6`](https://github.com/nakita628/truth/commit/11d63a68b5b58854f38a4b138a69a0acb74c7367) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a cyclic union checks what every member holds it to. In a tree type, a `oneOf` whose members hold an array of the `oneOf`, any value passed as a child of every member but the first: ArkType 2.2.10 skips that check when it comes to the cycle through a member, and the union was written after its members. A union that its own members reach again is now written ahead of the other entries of the `scope`. Two cyclic unions that share members can still leave a member unchecked, which the README lists.

## 0.15.93

### Patch Changes

- [#557](https://github.com/nakita628/truth/pull/557) [`8076ff4`](https://github.com/nakita628/truth/commit/8076ff4c45f09be2f37677bfa860e2a57c1778a3) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a long union inside a `scope` type-checks. Its members were joined one bracket per member (`[[[a,"|",b],"|",c],"|",d]`), which nests as deep as the union is long, and TypeScript gave up on a large cyclic discriminated `oneOf` with TS2589 ("Type instantiation is excessively deep"). The members are now halved (`[[a,"|",b],"|",[c,"|",d]]`), so 26 members are 5 brackets deep, not 25. A union reads the same however its members are grouped.

## 0.15.92

### Patch Changes

- [#555](https://github.com/nakita628/truth/pull/555) [`f36e771`](https://github.com/nakita628/truth/commit/f36e7715b2a3aa550bc8480c4f89c4ee4bb424c3) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a `default` is left out again, as before 0.15.91. That release wrote a property's default in ArkType's own syntax (`["number.integer", "=", 1]`), which broke generated modules in two ways:

  - An object with a default could not be a member of an `anyOf` / `oneOf` of objects. A default is a morph, and ArkType refuses a union of a morph with a member whose input overlaps, so the module threw a `ParseError` when it loaded.
  - A described property with a default (`type("boolean").describe("...")` in the default tuple) did not type-check (TS2322).

  A union can reference an object from anywhere, another file included, so no default is safe to write. The README lists this under the known limitations.

## 0.15.91

### Patch Changes

- [#553](https://github.com/nakita628/truth/pull/553) [`156f9d3`](https://github.com/nakita628/truth/commit/156f9d3f3e5842844f3510cf0c347182c02fcc3f) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a missing property is filled with its `default`, as in Zod, Valibot and Effect. `{ type: 'object', properties: { page: { type: 'integer', default: 1 } } }` was `type({ "page?": "number.integer" })`, which read `{}` as `{}`; it is now `type({ page: ["number.integer", "=", 1] })`, which reads it as `{ page: 1 }`. A default in an `allOf` member of its own counts, an array or object default is made anew for each value, and on the string wire the default is the text its reader takes.

  ArkType checks a default where the type is defined and throws when the type refuses it, so a default is written only when it is known to be a value of its node. A node with a keyword that is not worked out when generating (`pattern`, a string `format`, a union, an extension that transforms), or a wire value read two ways, keeps no default, as before. The README lists this.

## 0.15.90

### Patch Changes

- [#551](https://github.com/nakita628/truth/pull/551) [`cf51c29`](https://github.com/nakita628/truth/commit/cf51c29bd6aa3cd028af1e96cbe40e15608f6a30) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: an enum that mixes strings with 64-bit integers takes its integer members from a JSON value. `{ type: ['string', 'integer'], format: 'int64', enum: ['none', -1, 2] }` wrote its members as bigint literals but read nothing into them, so the body `{ "rank": 2 }` was refused. A number is now read as the bigint member it equals, and so are its digits (`"2"`) where no string member spells them, which is what the string wire and an all-number 64-bit enum already take.

## 0.15.89

### Patch Changes

- [#549](https://github.com/nakita628/truth/pull/549) [`291e0c8`](https://github.com/nakita628/truth/commit/291e0c850da160e3bece358e71a01588c022dc9e) Thanks [@nakita628](https://github.com/nakita628)! - Zod: a `format: binary` string is `z.file()` alone. `minLength` / `maxLength`, `pattern`, the transforms (`x-trim`, ...) and `x-startsWith` / `x-endsWith` / `x-includes` beside it are left out, as in Valibot, Effect and ArkType. They used to be chained on the file: `.startsWith()` and `.regex()` do not exist on `z.file()`, a length check threw on a `File`, and a `.trim()` pipe refused every file.

## 0.15.88

### Patch Changes

- [#547](https://github.com/nakita628/truth/pull/547) [`4087637`](https://github.com/nakita628/truth/commit/4087637abaa20f126a3c0c87f180f3fee0769138) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a message reaches the value it is written for.

  - A nullable node's `x-error-message` is reported for a value of the wrong kind. `{ type: ['array', 'null'], 'x-error-message': 'bad' }` given `5` said "must be an object or null"; it now says "must be bad (was a number)". The elements and the narrows under it keep their own messages.
  - A closed tuple's `x-unevaluatedItems-message` is reported for its length only. A value that is no array reports `x-error-message` (or ArkType's own "must be an array"), not the unevaluated-items message.

  Both are set with ArkType's `problem` configuration on the node, so the inferred types do not change.

## 0.15.87

### Patch Changes

- [#545](https://github.com/nakita628/truth/pull/545) [`fb87d67`](https://github.com/nakita628/truth/commit/fb87d67e7dc832c2f3d3b738cadb087015520a0a) Thanks [@nakita628](https://github.com/nakita628)! - Messages follow one rule in every target: `x-<keyword>-message`, else `x-error-message`, else the validator's own text.

  - An empty message (`x-minLength-message: ''`) is no message in every target. It used to be reported as an empty string by Zod, Valibot, Effect and TypeBox; only ArkType fell back.
  - Array keywords with no message of their own (`minItems`, `maxItems`, `uniqueItems`) report `x-error-message` in Valibot, Effect and TypeBox, as they already do in Zod and ArkType. In Valibot the array itself reports it too (`v.array(item, message)`).
  - Valibot: string and number keywords with no message of their own (`pattern`, `minLength`, `maxLength`, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf`) report `x-error-message`, as they do in the other targets.

## 0.15.86

### Patch Changes

- [#543](https://github.com/nakita628/truth/pull/543) [`63f0c48`](https://github.com/nakita628/truth/commit/63f0c48bbda25efdbc30283017e2d29274eea79a) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: an `unevaluatedProperties` that holds a schema beside `anyOf` / `oneOf` is read. `{ oneOf: [...], unevaluatedProperties: { type: 'string' } }` used to let an unevaluated key through whatever its value; it is now `Type.Intersect([Type.Union([...])], { unevaluatedProperties: Type.String() })`, which TypeBox checks itself. `patternProperties` beside it are held in the same intersection.

## 0.15.85

### Patch Changes

- [#541](https://github.com/nakita628/truth/pull/541) [`5795376`](https://github.com/nakita628/truth/commit/5795376a2c96bd47478dbc86a3e2bb17479ec6d2) Thanks [@nakita628](https://github.com/nakita628)! - A key that `additionalProperties` refuses beside `allOf` / `anyOf` / `oneOf` is reported at its path.

  - Zod and Valibot: the key check sat in a union with "any value that is not an object", so a refused key came out as one "Invalid input" at the root, and `x-additionalProperties-message` never surfaced. The check now reports its own issues: the key's path, and `x-additionalProperties-message`, else the node's `x-error-message`, else the issue of the schema the value was held to. Valibot's issues for `patternProperties` and `unevaluatedProperties` beside a combinator carry the key's path too.
  - Effect: the key filters for `additionalProperties`, `unevaluatedProperties` and `patternProperties` beside a combinator return the issue at the key's path instead of a failure at the node.
  - Zod, Valibot and Effect: `unevaluatedProperties` and `patternProperties` beside a combinator fall back to the node's `x-error-message`.

  The values these keywords hold are still checked, not decoded, in every target. The README lists it under the known limitations.

## 0.15.84

### Patch Changes

- [#538](https://github.com/nakita628/truth/pull/538) [`8bf6dfb`](https://github.com/nakita628/truth/commit/8bf6dfb63a52e5d9b2545040b069ebff38d4eead) Thanks [@nakita628](https://github.com/nakita628)! - - ArkType: a keyword-only `allOf` member beside a 64-bit member read through a `$ref` checks the decoded value. `allOf: [{ $ref: '#/$defs/Id' }, { minimum: 5 }]` with an `int64` `Id` used to take the digits `"3"` and give `3n`, while the number `3` was refused.
  - Zod: `minLength` / `maxLength` on a string node count characters (code points), as JSON Schema defines them and as the other targets and Zod's own keyword-only members already do. `maxLength: 1` now takes `"😀"`. `.min(1)`, `.min(0)`, `.max(0)` and `.length(0)` are kept, since both counts agree there; any other bound is a `.check()` that raises the same `too_small` / `too_big` issue Zod's check does.

## 0.15.83

### Patch Changes

- [#536](https://github.com/nakita628/truth/pull/536) [`4944209`](https://github.com/nakita628/truth/commit/49442091d7f598e4f277815fe93ae6794b7dff6a) Thanks [@nakita628](https://github.com/nakita628)! - Zod and Valibot: keys named like `Object.prototype` members are read as the keys the value sent.

  - An optional property named `constructor`, `toString`, `valueOf` (or another `Object.prototype` member) no longer refuses an object that leaves it out, and a required one that is missing is refused as missing. The object stays a `z.object()` / `v.object()`.
  - `required`, `dependentRequired` and `dependentSchemas` test such a key as an own key, so a dependency on `constructor` applies only when the value sent it. In Valibot a key they wait on that the object would drop (`constructor`, `prototype`) is declared, so it is kept in the output.
  - `__proto__` is not read by either library's objects, so it is neither required nor waited on, and Valibot's declared types leave it out. A Valibot `oneOf` with a discriminator named `__proto__` loads and tells its members apart by their shapes; it used to throw on every parse.

## 0.15.82

### Patch Changes

- [#534](https://github.com/nakita628/truth/pull/534) [`dde0a7a`](https://github.com/nakita628/truth/commit/dde0a7adf3bbc5b8e864c922b32332f598b93843) Thanks [@nakita628](https://github.com/nakita628)! - Effect: an `allOf` of object members keeps what each member checks beside its fields. The merged struct carries a member's `minProperties`, `maxProperties`, `propertyNames`, `patternProperties`, `dependentRequired`, `dependentSchemas`, `if` / `then` / `else`, a `required` key no property declares, and `additionalProperties` / `unevaluatedProperties`, each under its own message, also when the merge is itself an `allOf` member and on the string wire. A key that several members declare, where one converts the value (an `int64`, a default, a wire parameter), is one field that holds every declaration: `minimum: 0` beside an `int64` now refuses `-1`.

## 0.15.81

### Patch Changes

- [#530](https://github.com/nakita628/truth/pull/530) [`9bac661`](https://github.com/nakita628/truth/commit/9bac661ed27bb0ded05e7a6138d8826815a60614) Thanks [@nakita628](https://github.com/nakita628)! - A node with no `type` whose keywords read an object's keys (`minProperties`, `dependentRequired`, `if` / `then`, ...) reports a keyword's own `x-<keyword>-message` in every target, and its `x-error-message` for a keyword with none. Before, only `x-error-message` was reported, and TypeBox left the per-keyword messages out of an object with no `properties`.

## 0.15.80

### Patch Changes

- [#528](https://github.com/nakita628/truth/pull/528) [`8badbd9`](https://github.com/nakita628/truth/commit/8badbd965e118780589a01fa07fd36b815e1671b) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: an object's `x-properties-message` beside an `allOf` / `anyOf` / `oneOf` is no longer replaced by the node's OpenAPI `description`. The description now describes the combinator alone, so a value no branch takes still reports it.

## 0.15.79

### Patch Changes

- [#521](https://github.com/nakita628/truth/pull/521) [`1691905`](https://github.com/nakita628/truth/commit/16919052146dcfc600b719e84209c154d17c0edf) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, ArkType reads a union in member order when a member is a `$ref` whose definition reads the text through a morph. The alias does not show the morph, so the union was written unordered (`"'1' | Num"`), and ArkType refused it as the scope was built: importing the generated module threw `An unordered union of a type including a morph and a type with overlapping input is indeterminate`.

## 0.15.78

### Patch Changes

- [#519](https://github.com/nakita628/truth/pull/519) [`072a494`](https://github.com/nakita628/truth/commit/072a494f7af5b3149c68fff4ea859e0dbbb6e0cc) Thanks [@nakita628](https://github.com/nakita628)! - A number `default` of a union that mixes a 64-bit member with other kinds is written as the bigint of the member it is for, in Zod, Valibot and Effect. `anyOf: [{ const: '1' }, { const: 1, format: 'int64' }], default: 1` was `.default(1)` in Zod and `Effect.succeed(1)` on Effect's decoded side, a number the union never gives (and one Zod's types refuse); it is now `1n`. On the string wire, Valibot lets such a member take the bigint when an earlier member reads the default's text as another value.

## 0.15.77

### Patch Changes

- [#517](https://github.com/nakita628/truth/pull/517) [`d2661b2`](https://github.com/nakita628/truth/commit/d2661b21d6302181595b7e67ee434c2d24580bcb) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Valibot gives a union's number or boolean default as the value when an earlier member reads the default's text as another value, and lets the member the default is for take it. `anyOf: [{ type: 'string' }, { type: 'integer' }], default: 5` filled a missing parameter with `'5'`, and `anyOf: [{ type: 'boolean' }, { type: 'integer' }], default: 1` with `true`; both now give the default as written, as Zod and Effect do.

## 0.15.76

### Patch Changes

- [#515](https://github.com/nakita628/truth/pull/515) [`fa9b5fb`](https://github.com/nakita628/truth/commit/fa9b5fb84c3222ef3447abe26fc0b43fed732f39) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Valibot spells an object default field by field, each for the property that reads it, as it does an array's elements. The fields were written as values while the properties read text, so a missing parameter with an object default (`default: { a: 1 }`) was refused with `Expected string but received 1`.

## 0.15.75

### Patch Changes

- [#513](https://github.com/nakita628/truth/pull/513) [`5ec44ad`](https://github.com/nakita628/truth/commit/5ec44adc410bc86c36fcef74cf0dcfcf22ea4a43) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Valibot spells an array default element by element, each for the reader at its position: as its text where that reader reads text, and as itself where the reader takes the value (`x-coerce: false`) or where the text would read as another member of a union or enum. A tuple whose positions read the wire differently could not fill in its default, and `items: { anyOf: [{ const: '1' }, { const: 1 }] }` with `default: [1]` read as `['1']`.

## 0.15.74

### Patch Changes

- [#511](https://github.com/nakita628/truth/pull/511) [`c79235d`](https://github.com/nakita628/truth/commit/c79235dfbd6c10469bb0e83b1ffb878b3cb134de) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Valibot reads the text `null` ahead of a nullable `$ref`, combinator or array by what the node holds, as it spells the node's default, not by the `x-coerce` beside it. With `x-coerce: false` beside a `$ref` whose definition reads text, `?p=null` reached the definition as the text `"null"` and was refused.

## 0.15.73

### Patch Changes

- [#509](https://github.com/nakita628/truth/pull/509) [`d59b0e0`](https://github.com/nakita628/truth/commit/d59b0e078b8deb8ede00f64325d581bd10491cb5) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox holds `additionalProperties` beside `allOf` / `anyOf` / `oneOf`, as the other targets do. The keyword was dropped there, so `{ allOf: [...], additionalProperties: false }` accepted any extra key. The node is now intersected with an object closed over its own `properties` and `patternProperties` (or one of the other JSON types, which `additionalProperties` does not read).

## 0.15.72

### Patch Changes

- [#507](https://github.com/nakita628/truth/pull/507) [`86162f4`](https://github.com/nakita628/truth/commit/86162f475dea29ec819f4be0703815bcd751c813) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox holds `required` beside a record. `{ additionalProperties: { type: 'string' }, required: ['a'] }` was `Type.Record(...)` with a `required` option, which `Value.Check` ignores, so `{}` was accepted. A required key is now declared as a property holding what every key holds: `Type.Object({ a: Type.String() }, { additionalProperties: Type.String() })`.

## 0.15.71

### Patch Changes

- [#506](https://github.com/nakita628/truth/pull/506) [`228019d`](https://github.com/nakita628/truth/commit/228019dffeaabac3b7ecc87af471b782f9167206) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Effect gives a default beside a `$ref`, a combinator or an array as the decoded value whenever what the node holds reads text, whatever `x-coerce` the node itself carries. With `x-coerce: false` on such a node the default was decoded through the text reader: the output did not compile, and a missing parameter failed with `Expected string`.

## 0.15.70

### Patch Changes

- [#504](https://github.com/nakita628/truth/pull/504) [`85d3673`](https://github.com/nakita628/truth/commit/85d367329546b05a5989650aae3f8562fec47cd9) Thanks [@nakita628](https://github.com/nakita628)! - A `default` written beside a `$ref` to a component (`{ $ref: '#/components/schemas/Direction', default: 'right' }` where the enum is `Left | Right`) is read against that component, in component schemas, parameters, headers, media types and inline schemas, for every target. One the component does not take is left out: it was written as it stood, and the generated module did not type-check (`TS2769` in Zod). `oas-truth` hands the components to `schema-truth` as `definitions`, which reads them as it reads a document's own.

## 0.15.69

### Patch Changes

- [#501](https://github.com/nakita628/truth/pull/501) [`4996489`](https://github.com/nakita628/truth/commit/4996489bfb875a83691ad6bf74ee95fb418daad4) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, ArkType reads an `allOf` member that carries `x-coerce: false` as the number there, as Zod, Valibot and Effect do. Numeric members were merged into one reader of text whatever a member said, so `allOf: [{ type: 'integer', 'x-coerce': false }]` refused `20` and took `'20'`.

- [#499](https://github.com/nakita628/truth/pull/499) [`fd849ee`](https://github.com/nakita628/truth/commit/fd849eeb6fa442e0ee00b1701ec06f8060cb6e26) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Zod reads a `type: 'boolean'` node with `x-coerce: false` as the value there (`z.boolean()`), as its number and integer branches do and as Valibot, Effect and ArkType read it. It emitted `z.stringbool()`, so the text `"true"` was read as `true`.

## 0.15.68

### Patch Changes

- [#498](https://github.com/nakita628/truth/pull/498) [`86399af`](https://github.com/nakita628/truth/commit/86399af7af6d58300c93a88230c0eb351595734d) Thanks [@nakita628](https://github.com/nakita628)! - A node with a `$ref`, `type: 'array'` and `items` that is a `$ref` is read as the reference and the array together wherever a generator meets it, so it keeps its `default`, `nullable`, metadata and, on the string wire, the read of a parameter sent once. The emitters wrote a bare array of the items for such a node.

## 0.15.67

### Patch Changes

- [#497](https://github.com/nakita628/truth/pull/497) [`90f792a`](https://github.com/nakita628/truth/commit/90f792abd66cf36e3f5312bf1e7bf4eb8eb465af) Thanks [@nakita628](https://github.com/nakita628)! - Generation no longer takes time exponential in depth when a `default` sits on a node whose definitions name the next one more than once (`anyOf: [{ $ref: D1 }, { $ref: D1 }]`, eighteen deep, took seconds). Reading a default, finding its 64-bit format and reading how it arrives on the wire now go through each definition once.

## 0.15.66

### Patch Changes

- [#494](https://github.com/nakita628/truth/pull/494) [`32bfc74`](https://github.com/nakita628/truth/commit/32bfc74c734533fb42dcfdb8af212b667b466bb0) Thanks [@nakita628](https://github.com/nakita628)! - A 64-bit integer default keeps its digits when the text is padded, carries a leading `+` or ends in an integral `.0` (`' 9223372036854775807'` was read through a number and written as `9223372036854775808n`). An `int64` or `uint64` default outside the format's range is left out however it is written: `'-1'` or `-1` on a `uint64`, and a JSON number such as `1e19` on an `int64`.

## 0.15.65

### Patch Changes

- [#493](https://github.com/nakita628/truth/pull/493) [`a8ee75c`](https://github.com/nakita628/truth/commit/a8ee75c42f9a5e10bbe7c58fda977fd2a322a628) Thanks [@nakita628](https://github.com/nakita628)! - Zod reads `x-catch` and `x-prefault` values as it reads a `default`: text is read for the node's type (`'7'` on an integer is `7`, and `7n` on a 64-bit one), and a value the node does not take is left out. Digit text on a 64-bit integer was written as a string, which did not type-check.

## 0.15.64

### Patch Changes

- [#336](https://github.com/nakita628/truth/pull/336) [`bd0341a`](https://github.com/nakita628/truth/commit/bd0341a9fe45f2943419f5955ba66941df5813b4) Thanks [@nakita628](https://github.com/nakita628)! - - **Zod, Valibot and Effect, 64-bit digit-string defaults:** a `default` written as digits for an `int64`, `uint64` or `bigint` integer past 2^53 is now written from its canonical digits (`9223372036854775807n`), not read through a number first, which rounded it to `9223372036854775808n`. This holds beside a `$ref`, behind an `allOf` and in a union (the nullable `anyOf` of OpenAPI 3.1 included), where the digits are written in the format of the member that reads them: `oneOf: [int64, uint64]` takes a value only `uint64` holds, and a narrower integer member beside an `int64` no longer rounds it. A digit string outside the format's range is dropped. Zod and Valibot also write it this way in array elements and object fields. A string member or an `enum` that keeps the text still writes it as text, a node that is a `number` too reads it as a number as before, and TypeBox keeps reading it as a number, since `Type.Integer` holds one.

## 0.15.63

### Patch Changes

- [#489](https://github.com/nakita628/truth/pull/489) [`9b73f2c`](https://github.com/nakita628/truth/commit/9b73f2cd405201f41a3dd30f74b92fe7fb5c57ff) Thanks [@nakita628](https://github.com/nakita628)! - Effect writes an array or object default with bigint literals wherever a 64-bit or `format: bigint` integer holds one of its values, as Zod and Valibot do. The value was written as JSON, so a default such as `[8]` on `format: bigint` items did not type-check.

## 0.15.62

### Patch Changes

- [#487](https://github.com/nakita628/truth/pull/487) [`a206939`](https://github.com/nakita628/truth/commit/a206939e329a5c358d0b69739f5d5f14ea62c0be) Thanks [@nakita628](https://github.com/nakita628)! - Effect wraps a default written in an `allOf` member of its own as it wraps one beside the `allOf`: the annotations, `x-brand` and code extensions beside the `allOf` are kept, the default is read for the type the members give (`'3'` on an integer is `3`), and one the members cannot take is dropped. `{ allOf: [{ type: 'integer' }, { default: '3' }] }` did not compile.

## 0.15.61

### Patch Changes

- [#486](https://github.com/nakita628/truth/pull/486) [`d6ef937`](https://github.com/nakita628/truth/commit/d6ef937f2243edd6fa0f16deafa07f15f23a9fee) Thanks [@nakita628](https://github.com/nakita628)! - An `allOf` of a 64-bit integer and a plain `integer` member, such as `allOf: [{ $ref: '#/components/schemas/Int64' }, { type: 'integer', minimum: 0 }]`, reads one bigint and checks the second member's keywords on it. Zod, Valibot, Effect and ArkType emitted a bigint schema intersected with a number schema, which no value meets. A keyword-only member beside a `$ref` to a 64-bit integer is checked on the bigint too in Zod and Valibot, where the intersection could not merge the two values.

## 0.15.60

### Patch Changes

- [#484](https://github.com/nakita628/truth/pull/484) [`45bdc03`](https://github.com/nakita628/truth/commit/45bdc03a017132e03e885dfc1eb586f3c47754f3) Thanks [@nakita628](https://github.com/nakita628)! - A node typed `['integer', 'number']` with a 64-bit format writes its default as a number, as the schema it is emitted as takes. Zod, Valibot and Effect wrote a bigint (`z.number().default(5n)`), which did not type-check.

## 0.15.59

### Patch Changes

- [#482](https://github.com/nakita628/truth/pull/482) [`034af8a`](https://github.com/nakita628/truth/commit/034af8a1bb806da14d7c29bdc3cb35dbf0a6469f) Thanks [@nakita628](https://github.com/nakita628)! - An `if` / `then` / `else` beside an `allOf`, `anyOf` or `oneOf`, or on a schema with no `type`, is checked in every target. It was dropped: `{ oneOf: [{ type: 'object' }], if: { required: ['a'] }, then: { required: ['b'] } }` took `{ a: 1 }`.

## 0.15.58

### Patch Changes

- [#480](https://github.com/nakita628/truth/pull/480) [`1bdef88`](https://github.com/nakita628/truth/commit/1bdef88590fa2a85607a53961be382fc1758d69d) Thanks [@nakita628](https://github.com/nakita628)! - A `oneOf` or an `anyOf` beside an `allOf`, and a `type` (other than `object`) with its keywords beside an `allOf`, apply together with the `allOf` in every target. Only the union, or only the `allOf` members, was read: `{ anyOf: [integer, string], allOf: [{ minimum: 5 }] }` took `1`, and `{ type: 'string', allOf: [{ minLength: 1 }] }` took `42`.

## 0.15.57

### Patch Changes

- [#478](https://github.com/nakita628/truth/pull/478) [`f7cc238`](https://github.com/nakita628/truth/commit/f7cc238d8ab7e5608d6552bf39307cd2be7e797a) Thanks [@nakita628](https://github.com/nakita628)! - A draft 2019-09 `items` list is read position by position in every target, with `additionalItems` holding the elements after it, as `prefixItems` and `items` are in 2020-12. Zod, Valibot, Effect and TypeBox read the list as an array of its first schema, so `{ items: [string, integer] }` refused `['a', 1]`; a default such as `['a', 1]` is kept too.

## 0.15.56

### Patch Changes

- [#475](https://github.com/nakita628/truth/pull/475) [`fb95673`](https://github.com/nakita628/truth/commit/fb95673459551854cc69d6cd42f0c923469f8f44) Thanks [@nakita628](https://github.com/nakita628)! - ArkType with the `readonly` option no longer throws `RangeError: Maximum call stack size exceeded` on a document whose definition reaches itself. Such a definition is left mutable; the others are readonly as before.

## 0.15.55

### Patch Changes

- [#474](https://github.com/nakita628/truth/pull/474) [`7fc3666`](https://github.com/nakita628/truth/commit/7fc3666ceb3769eae13e225fb11e97d62a04e12f) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and TypeBox read `prefixItems` as JSON Schema 2020-12 does, as ArkType already did. A position `minItems` does not reach may be left out, the elements after the prefix meet `items` (or `unevaluatedItems`) and are open without it, and `minItems` / `maxItems` are checked. `{ prefixItems: [string, integer] }` used to be a closed tuple of exactly two elements that dropped an `items` schema beside it; write `minItems: 2` and `items: false` for that tuple.

## 0.15.54

### Patch Changes

- [#472](https://github.com/nakita628/truth/pull/472) [`cf6f5b2`](https://github.com/nakita628/truth/commit/cf6f5b22c0b7e4d26d7003dcb6da56a7f8aa03e1) Thanks [@nakita628](https://github.com/nakita628)! - Array, string and numeric keywords on a schema with no `type` are checked in every target: `{ minItems: 1 }` refuses an empty list and lets any value that is not a list through, as JSON Schema reads it. Such a schema used to accept every value. This also covers a size written beside a `$ref` without `type: 'array'`, and an array keyword alone in an `allOf` member.

## 0.15.53

### Patch Changes

- [#470](https://github.com/nakita628/truth/pull/470) [`6e53eb8`](https://github.com/nakita628/truth/commit/6e53eb877e5cec4e851750ad4a9c4b673c2b7847) Thanks [@nakita628](https://github.com/nakita628)! - Document how ArkType reports a missing required property named like an `Object.prototype` member (`toString`, `valueOf`, ...): the object is refused for the inherited member's type, not as a missing key.

## 0.15.52

### Patch Changes

- [#466](https://github.com/nakita628/truth/pull/466) [`d3a56dd`](https://github.com/nakita628/truth/commit/d3a56dddbf5b91a6fe766206b7dd3b4e2026d9a0) Thanks [@nakita628](https://github.com/nakita628)! - The keywords written beside a `$ref` apply together with the schema it names, in every target, as JSON Schema 2019-09 and later and OpenAPI 3.1 read them. `{ $ref, type: 'array', minItems: 1 }` took an empty list and `{ $ref, maxLength: 3 }` any text, since only the reference was read; each is now the `allOf` of the reference and the keywords. A `type` written alone beside a `$ref` is left as it was.

## 0.15.51

### Patch Changes

- [#453](https://github.com/nakita628/truth/pull/453) [`863e319`](https://github.com/nakita628/truth/commit/863e319451166873b9695181098826596aba9a82) Thanks [@nakita628](https://github.com/nakita628)! - A `pattern` written for another regular-expression engine is read into the JavaScript one that means the same, where it used to be emitted as a literal that does not parse. A leading inline flag group (`(?i)`, `(?s)`, `(?m)`) becomes the flag, a Python named group `(?P<name>...)` becomes `(?<name>...)`, a Java property such as `\p{IsLetter}` becomes `\p{Letter}`, and a POSIX class such as `\p{Print}` becomes its ASCII characters. This applies to Zod, Valibot, Effect and ArkType; TypeBox's pattern string gets the group and the property, and keeps an inline flag as text.

## 0.15.50

### Patch Changes

- [#448](https://github.com/nakita628/truth/pull/448) [`51d6522`](https://github.com/nakita628/truth/commit/51d6522ecbbc1f6b5d35fa5b5909ab57515e98e1) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a `format: binary` string is a `File` without the text keywords beside it. `minLength`, `maxLength`, `pattern`, `x-trim` and the other string checks used to be stacked on the `File`, which did not type-check (`TS2488`) and threw or refused every value at runtime.

## 0.15.49

### Patch Changes

- [#437](https://github.com/nakita628/truth/pull/437) [`a096bb0`](https://github.com/nakita628/truth/commit/a096bb066c24140b7c92996e92684662822ccd3d) Thanks [@nakita628](https://github.com/nakita628)! - Valibot now wraps a `default` that sits in an `allOf` member of its own (`allOf: [{ type: 'integer' }, { default: 1 }]`) the way it wraps one beside the `allOf`. The keywords beside the `allOf` (`description`, `x-brand`, `x-fallback`, code extensions) are kept, and the default is read against the node: the text `'3'` for an integer is `3`, a 64-bit integer's is a bigint, and one the node can't take is dropped, so the property stays optional. On the string wire the text `null` is read ahead of a nullable `allOf`, and the input side is documented. Before, Valibot built that `v.optional(...)` on its own and left all of this out, so a missing property with the default `'3'` failed with `Expected number but received "3"` ([#412](https://github.com/nakita628/truth/issues/412)).

## 0.15.48

### Patch Changes

- [#434](https://github.com/nakita628/truth/pull/434) [`4cac34e`](https://github.com/nakita628/truth/commit/4cac34e4f9b06e7bca51b1ba504a4905687cc672) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, schema-truth now works out which member of a union each text reaches when the union holds other members beside its `const`s ([#423](https://github.com/nakita628/truth/issues/423)): a `type: 'boolean'` member reads the stringbool spellings, a `type: 'integer'` or `type: 'number'` member every text of its kind, a `type: 'string'` member every text, and a nested union what its members read, in their order. So `anyOf: [{ const: '1' }, { const: 1 }, { type: 'boolean' }]` or `anyOf: [{ type: 'boolean' }, { const: 1 }]` now gets the `// ⚠️ union member 1 is never read from the wire` comment in Zod, Valibot, ArkType and Effect. In Valibot, a number or boolean `const` member whose text an earlier member takes first, and a boolean, integer or number member whose text an earlier `const` takes first, now also take that value, and a `default` on it is given as the value, as in Zod and Effect: `anyOf: [{ const: '1' }, { type: 'integer' }], default: 1` reads a missing parameter as `1` instead of `'1'`.

- [#426](https://github.com/nakita628/truth/pull/426) [`a947ed3`](https://github.com/nakita628/truth/commit/a947ed3aa51d9d09f2fc8e1c832e61ee5a59f982) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Valibot now spells a `default` beside a `$ref`, an `allOf`, an `anyOf` / `oneOf` or an array as what the node holds reads: the definition, the members (in a union, the member the default is meant for) or the items. It is written as its text only when they read text and none takes the value. So `{ $ref: '#/$defs/Count', default: 1 }` with `Count: { type: 'integer', 'x-coerce': false }` now gets `1`, and `{ type: 'array', items: { type: 'integer' }, 'x-coerce': false, default: [1] }` gets `['1']`. Before, the `x-coerce` of the node itself decided, so the reader refused the default and a missing parameter failed. A `$ref` to a definition the generator is not given keeps the value, as a default in an `allOf` member of its own does ([#415](https://github.com/nakita628/truth/issues/415)).

## 0.15.47

### Patch Changes

- [#429](https://github.com/nakita628/truth/pull/429) [`487585e`](https://github.com/nakita628/truth/commit/487585e363afcc5e23a389a9fcbd0dac8710921e) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, a union member written as a `$ref` to a `const`, or as a one-value `enum` with no `null`, now reads as that `const` when schema-truth works out which member each text reaches ([#421](https://github.com/nakita628/truth/issues/421)). So `anyOf: [{ $ref: '#/$defs/One' }, { const: 1 }]` with `One: { const: '1' }`, or `anyOf: [{ enum: ['1'] }, { const: 1 }]`, now gets the `// ⚠️ union member 1 is never read from the wire` comment in Zod, Valibot, ArkType and Effect, as a union of inline `const`s does ([#409](https://github.com/nakita628/truth/issues/409)). In Valibot, the member `1` also takes its own value there, and a `default: 1` on such a union is given as `1`, as in Zod and Effect, instead of the text `"1"`, which read as `'1'`.

## 0.15.46

### Patch Changes

- [#420](https://github.com/nakita628/truth/pull/420) [`5afebaa`](https://github.com/nakita628/truth/commit/5afebaa07ad7c458c09580cf6bc5ca25b3e7898e) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, a union of `const` members reads each text as the first member that takes it, so an earlier member can hide a later one: in `anyOf: [{ const: '1' }, { const: 1 }]` the text `"1"` reads as `'1'`, and `1` is never read. Zod, Valibot, ArkType and Effect now name each such member in a `// ⚠️` comment at the top of the generated file, as they do for an enum member a string member shadows ([#292](https://github.com/nakita628/truth/issues/292)). In Valibot, a number or boolean member whose text an earlier member reads now also takes its own value, and a `default` on it is given as that value, so a missing parameter reads as `1` (or `true`), as in Zod and Effect, instead of the string ([#409](https://github.com/nakita628/truth/issues/409)).

## 0.15.45

### Patch Changes

- [#417](https://github.com/nakita628/truth/pull/417) [`6afb766`](https://github.com/nakita628/truth/commit/6afb766cdd9ca6e2d50c2ea2c57f102679c8e425) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, an enum that mixes strings with 64-bit integers (`format: int64` or `uint64`) now reads each number member's text as the bigint its literal holds (`"2"` as `2n`) in Zod, Valibot, ArkType and Effect. Before, the text read as the number `2`, which the enum's `2n` literal refused, so the enum refused its own members, and in Valibot a missing parameter failed on the text default of such a member ([#407](https://github.com/nakita628/truth/issues/407)).

## 0.15.44

### Patch Changes

- [#411](https://github.com/nakita628/truth/pull/411) [`53b44a0`](https://github.com/nakita628/truth/commit/53b44a07055b89e9dbb6f34ab32a84e3f4c6fc9d) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, Valibot now writes a `default` that sits in an `allOf` member of its own (`allOf: [{ type: 'integer' }, { default: 1 }]`) as its text (`v.optional(..., '1')`), documented as the value, as it writes a default beside the `allOf`. Before, it was written as the value, which the members' text reader refused, so a missing parameter failed with `Invalid type: Expected string but received 1` where Zod and Effect return `1`. The default stays the value when a member reads values (`x-coerce: false`, also on an array's items), when no member reads text (a keyword-only check, a typeless or unknown `$ref`), and when it is an enum member that no wire text reads as ([#292](https://github.com/nakita628/truth/issues/292)) ([#406](https://github.com/nakita628/truth/issues/406)).

## 0.15.43

### Patch Changes

- [#405](https://github.com/nakita628/truth/pull/405) [`615db92`](https://github.com/nakita628/truth/commit/615db92863e3aa1f90ba0b19d0e2f6429b6df832) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire, an enum member whose text a string member spells (`1` in `enum: ['1', 1, 2]`) is never read from the wire, since the text `"1"` reads as the string. Zod, Valibot, ArkType and Effect now name each such member in a `// ⚠️` comment at the top of the generated file. In Valibot, a `default` on such a member, beside the enum, beside a `$ref` to it or on an `allOf`, `anyOf` or `oneOf` holding it, is given as the member itself (`v.optional(..., 1)`), so a missing parameter reads as `1`, as in Zod and Effect, not as the string `'1'` ([#292](https://github.com/nakita628/truth/issues/292)).

## 0.15.42

### Patch Changes

- [#290](https://github.com/nakita628/truth/pull/290) [`2bba65a`](https://github.com/nakita628/truth/commit/2bba65a4e310a528e74258811e2998c520667a1d) Thanks [@nakita628](https://github.com/nakita628)! - On the string wire (query, header, path and cookie parameters), an enum that mixes strings, numbers and booleans now reads each text as its member in Zod, Valibot, ArkType and Effect: `"1"` becomes `1` in `enum: ['none', 1, 2, 'latest']`, while a text a string member spells stays that string. Before, those members never matched wire text, and Valibot's text default (`'1'`) did not type-check against the literal union ([#217](https://github.com/nakita628/truth/issues/217)). Each member is read from its exact text (`"1"`, `"true"`), not from the other spellings the all-number and all-boolean paths take (`"1.0"`, `"yes"`).

## 0.15.41

### Patch Changes

- [#293](https://github.com/nakita628/truth/pull/293) [`0442187`](https://github.com/nakita628/truth/commit/04421875d7273874fcaf6af224d1aa9930f41d40) Thanks [@nakita628](https://github.com/nakita628)! - The checks a keyword-only `allOf` member emits (in Zod, Valibot, Effect and ArkType) now read values as JSON Schema does:

  - `minLength` / `maxLength` count code points, so `{ allOf: [{ maxLength: 1 }] }` accepts `"😀"`.
  - A fractional `multipleOf` reads past float error, so `0.3` is a multiple of `0.1`, as each generator's own number node reads it. A bigint is read exactly against any step, and a negative step has the multiples of its absolute value.
  - `pattern` is built with `new RegExp(...)` when the check runs, so a pattern the engine rejects no longer breaks the whole module on load.
  - `minimum` / `maximum` / `multipleOf` apply to a `bigint` value too (an int64 sibling) ([#186](https://github.com/nakita628/truth/issues/186)).

## 0.15.40

### Patch Changes

- [#396](https://github.com/nakita628/truth/pull/396) [`f7e282d`](https://github.com/nakita628/truth/commit/f7e282d653240edc5c8f9b416f90bc183141bd9b) Thanks [@nakita628](https://github.com/nakita628)! - Effect: keep an optional property optional when only a field inside it has a `default` (an `allOf` member's field, for example), instead of making the property required.

## 0.15.39

### Patch Changes

- [#393](https://github.com/nakita628/truth/pull/393) [`502026e`](https://github.com/nakita628/truth/commit/502026ed69a8c27a4db07d57513b16fb4c74e6b7) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: check the object keywords and `patternProperties` values beside an `anyOf` or `oneOf` with `unevaluatedProperties: false`. ArkType: keep the key checks beside a union on a string-wire parameter.

## 0.15.38

### Patch Changes

- [#387](https://github.com/nakita628/truth/pull/387) [`388b908`](https://github.com/nakita628/truth/commit/388b908a7d350548cc2534cccfe5b7a384de308d) Thanks [@nakita628](https://github.com/nakita628)! - Check `unevaluatedProperties` beside an `anyOf` or `oneOf` in every target (TypeBox: `false` only), refusing a key that no member names. A key that any member names counts as evaluated, even when only a failing member names it, so a valid value is never refused.

## 0.15.37

### Patch Changes

- [#383](https://github.com/nakita628/truth/pull/383) [`e99e195`](https://github.com/nakita628/truth/commit/e99e1955b8739ef65e11b6050b9b37fe87945f39) Thanks [@nakita628](https://github.com/nakita628)! - Effect: check an `allOf` member whose property a later member also declares, which the struct merge used to replace with the later member's field (`{ "b": 1 }` passed a `b: string` member).

## 0.15.36

### Patch Changes

- [#379](https://github.com/nakita628/truth/pull/379) [`3a663ea`](https://github.com/nakita628/truth/commit/3a663ea74f66135b2901d65f019ef171924c0306) Thanks [@nakita628](https://github.com/nakita628)! - Apply the object keywords beside a combinator that has `unevaluatedProperties`, report `x-error-message` when a value fails an `anyOf` or `oneOf`, and keep TypeBox's static type to objects when the combinator only takes objects.

## 0.15.35

### Patch Changes

- [#372](https://github.com/nakita628/truth/pull/372) [`6b8624c`](https://github.com/nakita628/truth/commit/6b8624c6f0024e78101101177ca53cc267bcafd7) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: closed objects and untyped object messages ([#369](https://github.com/nakita628/truth/issues/369)).

  - A closed object (`additionalProperties: false`) whose `required` names a key `properties` does not declare refuses that key as an extra key, as JSON Schema does, with or without a message. `"+": "reject"` used to take it as declared and accept it.
  - An untyped node whose keywords read an object's keys reports its `x-properties-message`, ahead of its OpenAPI `description`.

## 0.15.34

### Patch Changes

- [#367](https://github.com/nakita628/truth/pull/367) [`c20ef00`](https://github.com/nakita628/truth/commit/c20ef0074c4b66a9bcf55fd27e3617e43e2dcbb3) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: messages a closed object or a description used to hide ([#361](https://github.com/nakita628/truth/issues/361)).

  - A closed object (`additionalProperties: false`) with `x-additionalProperties-message`, or `x-error-message` alone, refuses its extra keys in the narrow that carries the message, instead of ArkType's own `"+": "reject"`, which reported its default message first. The check is an intersection member of its own, so it runs after the object's other checks pass, and ArkType's introspection no longer sees the object as closed.
  - A typed object's `x-properties-message` is no longer replaced by its OpenAPI `description`, and it now describes such an object with no `properties` too.

## 0.15.33

### Patch Changes

- [#363](https://github.com/nakita628/truth/pull/363) [`fd286be`](https://github.com/nakita628/truth/commit/fd286be26fa932ad65b0ce6bce4849a9295b20e3) Thanks [@nakita628](https://github.com/nakita628)! - A `format: binary` string reads `File` through `globalThis`, so a schema named `File` no longer shadows it ([#356](https://github.com/nakita628/truth/issues/356)).

  - ArkType checks it with `["instanceof",globalThis.File]` inside a scope.
  - Effect emits `Schema.instanceOf(globalThis.File)`.
  - Zod, Valibot and Effect declare it as `globalThis.File` instead of `string`, matching the schema that checks a file.

## 0.15.32

### Patch Changes

- [#359](https://github.com/nakita628/truth/pull/359) [`1b5fd83`](https://github.com/nakita628/truth/commit/1b5fd835f6d591cbf57bfee0c7872c301f217dfd) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: more `x-error-message` fallbacks and empty messages read as none ([#350](https://github.com/nakita628/truth/issues/350)).

  - On a typed object, `minProperties`, `maxProperties`, `patternProperties` and `propertyNames` without a message of their own report `x-error-message`, as do the extra-keys checks the generator emits as narrows (beside `patternProperties`, or for `unevaluatedProperties` and an `additionalProperties` schema).
  - A non-nullable array's `x-error-message` describes a value that is not an array, and the unevaluated-items check reports it. A tuple's `x-prefixItems-message` stays ahead of that fallback, and an array's message (`x-items-message`, `x-prefixItems-message` or `x-error-message`) is no longer replaced by its OpenAPI `description`.
  - An empty `x-properties-message` writes no `.describe("")`, and an empty `x-additionalProperties-message` or `x-unevaluatedProperties-message` adds no narrow of its own.

## 0.15.31

### Patch Changes

- [#355](https://github.com/nakita628/truth/pull/355) [`4df33f2`](https://github.com/nakita628/truth/commit/4df33f2fcd9955b6a1785b589b4eb60a051b6379) Thanks [@nakita628](https://github.com/nakita628)! - - **Zod, Valibot and Effect, declared types:** a `type: date` node is declared as `globalThis.Date`, so a schema named `Date` no longer shadows it in a recursive schema's type.
  - **ArkType, scope:** a `type: date` node in a scope checks `["instanceof", globalThis.Date]`, since a `$defs` entry named `Date` takes over the `"Date"` keyword there.
  - **Effect, `allOf` merge:** decoded members are merged by defining each own key, so an own `__proto__` key is kept rather than run through the setter.

## 0.15.30

### Patch Changes

- [#352](https://github.com/nakita628/truth/pull/352) [`80c4368`](https://github.com/nakita628/truth/commit/80c43681a449c54bf1de6fe2bdb0aafbaafcdb0b) Thanks [@nakita628](https://github.com/nakita628)! - - **Every target, shadowed globals:** generated checks now read `Object`, `Array`, `Number`, `Math`, `String`, `BigInt`, `RegExp`, `Set` and `Map` through `globalThis`, and so do `Date`, `URL`, `JSON` and `Reflect`. This covers the shared helpers (`propertyNames`, unevaluated keys, `not`, wire readers, regex scopes) as well as each generator's own checks. A schema named after one of these (`export const Object = ...`) no longer shadows the global its own checks call.

## 0.15.29

### Patch Changes

- [#349](https://github.com/nakita628/truth/pull/349) [`d4128e4`](https://github.com/nakita628/truth/commit/d4128e42046e6e77d012dc9f161c75e72ebe709e) Thanks [@nakita628](https://github.com/nakita628)! - - **ArkType, more message fallbacks:**
  - An empty message now counts as none in the remaining places: an untyped object-key check, `x-items-message` / `x-prefixItems-message`, `x-const-message`, `x-implication-message`, the `enum` message, `x-dependentRequired` / `x-dependentSchemas` / `x-then` / `x-else-message`. Before, it hid the fallback or wrote an empty error.
  - An array bound with no message of its own (item counts, `contains`, `uniqueItems`) falls back to `x-error-message`.

## 0.15.28

### Patch Changes

- [#346](https://github.com/nakita628/truth/pull/346) [`dc97e1a`](https://github.com/nakita628/truth/commit/dc97e1aac55e53e39cda78e5dc249d9210d66564) Thanks [@nakita628](https://github.com/nakita628)! - - **ArkType, message fallbacks:** an empty array, string-length or fractional-step message now counts as none, instead of an empty `must be  (was …)`. A string length bound no longer falls back to `x-required-message`. A bigint / int64 / uint64 bound reads its own per-keyword message and `x-error-message`. A count of one reads `1 item`.

## 0.15.27

### Patch Changes

- [#343](https://github.com/nakita628/truth/pull/343) [`475d119`](https://github.com/nakita628/truth/commit/475d119769574479892da31a3342ed14dca16342) Thanks [@nakita628](https://github.com/nakita628)! - - **ArkType, default narrow messages:** the `x-startsWith` / `x-endsWith` / `x-includes`, item-count and `contains` defaults name only the requirement (`must be a string starting with "https://"`, `must be an array of at least 2 items`), not `must be must ...`. A numeric bound with an empty per-keyword message falls back to its default, and a numeric bound's message no longer falls back to `x-required-message`.

## 0.15.26

### Patch Changes

- [#339](https://github.com/nakita628/truth/pull/339) [`f60ae3c`](https://github.com/nakita628/truth/commit/f60ae3c39e7f4155254fdac105c8467dbae19d4a) Thanks [@nakita628](https://github.com/nakita628)! - - **ArkType, default numeric messages:** when another numeric keyword has its own message, a bound without one now reads `must be at least 1` / `must be a multiple of 2`, not `must be must be >= 1`. `ctx.mustBe` already writes the leading "must be".

## 0.15.25

### Patch Changes

- [#338](https://github.com/nakita628/truth/pull/338) [`88dfb34`](https://github.com/nakita628/truth/commit/88dfb342ae9159c98fc08d8fc41ebdc5e9ba4479) Thanks [@nakita628](https://github.com/nakita628)! - - **ArkType, `type: 'object'` beside untyped members:** a node typed `object` whose fields sit in untyped `allOf` / `anyOf` / `oneOf` members now refuses arrays and functions, as an object node does.
  - **ArkType, shadowed globals:** the object-key checks the ArkType generator emits (`minProperties` / `maxProperties`, `dependentRequired` / `dependentSchemas`, `patternProperties`, additional and unevaluated keys) read `Object` and `Array` through `globalThis`, so a schema named `Object` or `Array` no longer shadows them there. Checks from shared helpers (`propertyNames`, and others) follow in [#337](https://github.com/nakita628/truth/issues/337).

## 0.15.24

### Patch Changes

- [#334](https://github.com/nakita628/truth/pull/334) [`0d085c6`](https://github.com/nakita628/truth/commit/0d085c6982da40b287335285e2acb1ab20463c42) Thanks [@nakita628](https://github.com/nakita628)! - - **Effect, `additionalProperties` beside a combinator:** a refused key reports `x-additionalProperties-message`, else the node's `x-error-message`, and the message is emitted once. The copy inside `Schema.is` never surfaced.

## 0.15.23

### Patch Changes

- [#331](https://github.com/nakita628/truth/pull/331) [`23fe959`](https://github.com/nakita628/truth/commit/23fe95994f69b7ab8da3597e9c2f82f6cd4bec47) Thanks [@nakita628](https://github.com/nakita628)! - - **Every target, `unevaluatedProperties` beside `if`:** the key check binds the `if` test to `$ifPassed` instead of `__ifPassed`, a name a `$defs` key or title could also produce as a schema identifier.

## 0.15.22

### Patch Changes

- [#325](https://github.com/nakita628/truth/pull/325) [`03fed7f`](https://github.com/nakita628/truth/commit/03fed7fb1bfd8d449b66bf2e083702a0e43ab2d5) Thanks [@nakita628](https://github.com/nakita628)! - - **Valibot and ArkType, fractional `multipleOf`:** a number node with a fractional step (`multipleOf: 0.1`) now accepts the values that are multiples of it in floating point, such as `0.3`, as Zod and Effect already do. ArkType threw on load for such a step (`%` takes an integer divisor), and Valibot's `v.multipleOf` rejected `0.3`. Such a step is now a float-tolerant check, so Valibot reports a `check` issue for it. A step binary holds exactly (`0.5`, `0.25`) keeps `v.multipleOf`. `@valibot/to-json-schema` cannot convert the check, so converting a Valibot schema with a step like `0.01` back to JSON Schema needs `errorMode: 'ignore'` or `'warn'`, as for the other `v.check` actions the generator emits.

## 0.15.21

### Patch Changes

- [#322](https://github.com/nakita628/truth/pull/322) [`b320793`](https://github.com/nakita628/truth/commit/b320793ee036e7e410a2a2c4023ecb3a0fb2cb99) Thanks [@nakita628](https://github.com/nakita628)! - - **Every target:** object keywords beside a combinator with `unevaluatedProperties: true` now apply. `true` holds nothing, so it no longer keeps them unchecked.
  - **ArkType, readonly scope:** a document with non-recursive `$defs` emitted with `readonly: true` now loads. The readonly object goes through the scope in a thunk, since a definition has no `.readonly()`.
  - **ArkType, nullable `x-readonly`:** a nullable `x-readonly` array or object is made readonly before `null` joins it, so it type-checks.

## 0.15.20

### Patch Changes

- [#315](https://github.com/nakita628/truth/pull/315) [`230c4cb`](https://github.com/nakita628/truth/commit/230c4cb0e646e5190f37916178a4f78b85dde832) Thanks [@nakita628](https://github.com/nakita628)! - Under `unevaluatedProperties: false`, an `if` that requires a defaulted key, or whose patterns match one, now leaves its branch keys unevaluated, as an `if` that declares that key already did. Before, it could accept a payload that JSON Schema refuses. A default from an `allOf` member or Zod's `x-prefault` counts too, and a `default` the generators drop no longer does. As before, a `then` / `else` key is refused even when the input sent the defaulted key itself: the check reads the value after defaults are filled in.

## 0.15.19

### Patch Changes

- [#311](https://github.com/nakita628/truth/pull/311) [`fa37eee`](https://github.com/nakita628/truth/commit/fa37eee7f8e374a485de473fa9085db057d39076) Thanks [@nakita628](https://github.com/nakita628)! - Zod and Valibot write a default that holds 64-bit integers with bigint literals: an array's items (`[4n]`), an object's fields, nested elements of a recursive schema, and values reached through a `$ref`, an `allOf` or a union such as OpenAPI 3.1's nullable `anyOf`. Before, they were written as numbers, which failed the type check. Zod's `x-prefault` and `x-catch` values get bigint literals too. A default with a fractional element, which no bigint spells, is dropped.

## 0.15.18

### Patch Changes

- [#305](https://github.com/nakita628/truth/pull/305) [`d69285e`](https://github.com/nakita628/truth/commit/d69285e58e2c9f7c655dcf8b64059cb2d5006c15) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect Schema and ArkType compile each `patternProperties` and evaluated-key pattern at most once per check, on first use, instead of once per key. A pattern that does not compile still throws only when a key is tested against it.

## 0.15.17

### Patch Changes

- [#300](https://github.com/nakita628/truth/pull/300) [`a2fcde8`](https://github.com/nakita628/truth/commit/a2fcde8ed97de383c6432d420e1bab82c778e981) Thanks [@nakita628](https://github.com/nakita628)! - A header or parameter given by `content` now reads the same in every slot. Inside a response, request body, path item or callback, a JSON `content` header or parameter is parsed before the check, as `components.headers` and `components.parameters` already parse it. A `content` entry that is a `$ref` to `components.mediaTypes` is resolved. A parameter whose `content` is not JSON is read as plain text, not split by its location's default style.

## 0.15.16

### Patch Changes

- [#295](https://github.com/nakita628/truth/pull/295) [`4ee4039`](https://github.com/nakita628/truth/commit/4ee403947d81c368d35d41a39eef45533ceb9473) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a nullable wire union (`oneOf` with a `null` member, `type: ['integer', 'boolean', 'null']`, or `nullable: true`) takes `null` inside its ordered union instead of failing when the module loads. In a scope, a wire union member that names an alias and a wire object with a property named like an `Object.prototype` member now resolve the alias. A draft 2019-09 `items` list is read as a prefix tuple, with `additionalItems` or `unevaluatedItems` holding the elements after it.

## 0.15.15

### Patch Changes

- [#288](https://github.com/nakita628/truth/pull/288) [`c7f3bdc`](https://github.com/nakita628/truth/commit/c7f3bdc7f247fafa470d33b9fe4334a645e7f9b1) Thanks [@nakita628](https://github.com/nakita628)! - Effect now applies `additionalProperties` beside `allOf` / `anyOf` / `oneOf`. The keys the node leaves undeclared are checked on the input, before the node's structs decode it and drop them, so `{ "c": 1 }` is rejected by `{ allOf: [...], properties: { a: {}, b: {} }, additionalProperties: false }`. Zod, Valibot and ArkType already did this ([#138](https://github.com/nakita628/truth/issues/138)).

## 0.15.14

### Patch Changes

- [#261](https://github.com/nakita628/truth/pull/261) [`ea288f3`](https://github.com/nakita628/truth/commit/ea288f3b1657464aa12081aabf7ed34749e4f011) Thanks [@nakita628](https://github.com/nakita628)! - Object keywords beside `allOf` / `anyOf` / `oneOf` (`properties`, `required`, `patternProperties`, `minProperties`, ...) are checked: the node becomes an `allOf` of an open object member holding them (applying when the value is an object) and the combinator, in Zod, Valibot, Effect, ArkType and TypeBox (Effect checks the member on the input and decodes through the combinator). They were dropped before, so `{ allOf: [{ type: 'object' }], properties: { a: { type: 'string' } } }` accepted `{ a: 1 }`. TypeBox also declares the `required` keys of an open object with no `properties` as unknown properties, since it ignores a `required` option alone.

  Where the combinator transforms values (a default, a 64-bit or bigint integer, a code extension), Zod, Valibot, ArkType and Effect check the sibling member on the input and let the combinator alone parse the value, so the two outputs never need merging. Elsewhere the member merges with the combinator (Effect included), keeping sibling-only keys and their defaults.
  On the check-only path the sibling keys and their defaults are checked but not in the output.

## 0.15.13

### Patch Changes

- [#283](https://github.com/nakita628/truth/pull/283) [`abd6b90`](https://github.com/nakita628/truth/commit/abd6b9021843fedc22e561ba83f21f8c1d309b69) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: inside a scope, `x-readonly`, `x-brand` and the code-extension wrappers are written as a thunk through the scope (`() => $.type(def).readonly()`), so a wrapped definition that names a scope alias loads instead of throwing "is unresolvable". oas-truth declares such a `$`-named scope in its cyclic declarations.

## 0.15.12

### Patch Changes

- [#275](https://github.com/nakita628/truth/pull/275) [`d95315f`](https://github.com/nakita628/truth/commit/d95315fdbc31124991ca3ea05376a278046a1ec0) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: an object schema now refuses arrays and functions, as Zod and Effect do, unless a required key rules them out already (one arrays and functions neither own nor inherit).

## 0.15.11

### Patch Changes

- [#273](https://github.com/nakita628/truth/pull/273) [`1af0746`](https://github.com/nakita628/truth/commit/1af074654d6598ba2f402550a09aaf90140bd21a) Thanks [@nakita628](https://github.com/nakita628)! - Never overwrite an explicit discriminator `mapping` entry: a key whose target is in another document (`Foo: other.yaml#/Foo`) now stays as written, and a cycle member or renamed member whose name spells it gets no value of its own, as for a key that resolves here ([#74](https://github.com/nakita628/truth/issues/74)).

## 0.15.10

### Patch Changes

- [#263](https://github.com/nakita628/truth/pull/263) [`3d3017b`](https://github.com/nakita628/truth/commit/3d3017be3e87007bd296b7912895ca220965ffa2) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: check an optional property named like an `Object.prototype` member (`toString`, `valueOf`) only when it is an own key, so an object without it is no longer refused through the inherited member. Such a key is typed `unknown`, and a refusal names the key.

## 0.15.9

### Patch Changes

- [#266](https://github.com/nakita628/truth/pull/266) [`c64b6e0`](https://github.com/nakita628/truth/commit/c64b6e04bd8618836b3da7e20464f7ce954c1947) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a key check beside an `allOf` that runs in a narrow now names the key it refuses (`zz must be removed`) instead of reporting an anonymous predicate. Evaluated patterns that refer back to a numbered group or name one are checked one by one, so joining them no longer renumbers their groups or repeats a group name.

## 0.15.8

### Patch Changes

- [#264](https://github.com/nakita628/truth/pull/264) [`3b21dda`](https://github.com/nakita628/truth/commit/3b21dda5bb22cb84b7b6dc3c1ed27f1ccc083b65) Thanks [@nakita628](https://github.com/nakita628)! - Read an array default under a draft-04 `items` list by the list's first schema, as the generators emit it, so `default: ['4']` beside `items: [{ type: 'integer' }]` becomes `[4]` instead of a default the emitted array rejects.

## 0.15.7

### Patch Changes

- [#258](https://github.com/nakita628/truth/pull/258) [`f882fc0`](https://github.com/nakita628/truth/commit/f882fc00fba2ec81dd878633a2f2ca8755c0bcc6) Thanks [@nakita628](https://github.com/nakita628)! - Generated regexes compile with the flags their pattern needs: `u` for a literal character above U+FFFF (an emoji range) too, and a `\p{...}` pattern keeps `u` instead of silently matching the text `p{L}`. With `u`, the Annex B syntax it refuses (identity escapes like `\_`, a lone `]` or `{`, `\8`, an octal escape, `\B` in a class) is written as what it meant, so the pattern compiles. An escaped surrogate pair asks for `u` too. Regex literals escape only unescaped slashes, line terminators and a trailing backslash, and an empty pattern is `/(?:)/`. ArkType checks a `patternProperties` pattern that needs `u` beside an `allOf` in a narrow, since its regex keys take no flags, and no longer double-escapes a slash.

## 0.15.6

### Patch Changes

- [#255](https://github.com/nakita628/truth/pull/255) [`faeac89`](https://github.com/nakita628/truth/commit/faeac89e3cf0cf97a95ab6ab0995a2d41fd47068) Thanks [@nakita628](https://github.com/nakita628)! - An open object (`additionalProperties: true`) keeps its undeclared keys in Effect (`Schema.StructWithRest`) and ArkType (no more `"+": "delete"`), as in Zod and Valibot. TypeBox keeps the key keywords (`minProperties`, ...) of an open object with no `properties` instead of emitting `Type.Any()`. A node with no `type` that holds only object keywords (`{ required: ['b'] }` in a `then` or a `dependentSchemas` entry) is now an object check that applies when the value is an object, in Zod, Valibot, Effect, ArkType and TypeBox, reporting its `x-error-message`; it accepted any value before. A bare `additionalProperties` or `unevaluatedProperties` member is left as it was. An Effect `allOf` of objects merges an open member's fields too.

## 0.15.5

### Patch Changes

- [#252](https://github.com/nakita628/truth/pull/252) [`14bc678`](https://github.com/nakita628/truth/commit/14bc6781a4b0446a0ee63dc4e707f2267f43140b) Thanks [@nakita628](https://github.com/nakita628)! - An object or array default is read against the schema at every depth: the declared keys of a loose object are read by their properties, a record or pattern value by its schema, and a tuple by its positions (and the rest by `unevaluatedItems`). TypeBox also reads a draft-04 `items` list and nested `$ref`s as it emits them, and drops a default that puts a number into a nested `Type.BigInt`, so `Value.Default` fills only values `Value.Check` accepts.

## 0.15.4

### Patch Changes

- [#249](https://github.com/nakita628/truth/pull/249) [`532c6b5`](https://github.com/nakita628/truth/commit/532c6b533e10b837f3b7277bb3a0d77342b3678f) Thanks [@nakita628](https://github.com/nakita628)! - A `__proto__` key is written as a computed key (`["__proto__"]:`) in the emitted object literals: object defaults (Zod `.default` / `.prefault` / `.catch`, Valibot, Effect and TypeBox), property maps, object `enum` members, Zod, Effect and TypeBox discriminator branches, and TypeBox `dependentRequired` / `patternProperties`. Conforming an object default keeps a declared `__proto__` key. So ArkType, Effect and TypeBox check a property named `__proto__` as an own property.

  Valibot, Zod, Yup and Ajv do not check such a property, even when it is required. Valibot leaves it out of the object, which before threw on every input, because `v.object` would let the input set the output's prototype. Zod skips a declared `__proto__`, and Yup and Ajv read the inherited `Object.prototype`. A Zod object `enum` member or discriminator branch on `__proto__` therefore does not narrow. How these libraries should check it is an open question ([#248](https://github.com/nakita628/truth/issues/248)).

## 0.15.3

### Patch Changes

- [#241](https://github.com/nakita628/truth/pull/241) [`484016f`](https://github.com/nakita628/truth/commit/484016fb7234a717f4e27f9208c7f16ef42cb745) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a nullable wire array parameter loads and takes `null`; scoped wire parameters read their `null` text and serialization in definition syntax, so they resolve scope aliases; `items: false` without `prefixItems` allows only `[]`; `unevaluatedItems` without `prefixItems` or `items` holds every element; and a scoped wire union builds its branches once.

## 0.15.2

### Patch Changes

- [#185](https://github.com/nakita628/truth/pull/185) [`8f15291`](https://github.com/nakita628/truth/commit/8f152913dc5c83d8f51f93cb5d3e06f0de2e477c) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: a keyword-only `allOf` member that no sibling absorbs is now checked once per distinct message its keywords report (each keyword's own, else `x-error-message`), so keywords sharing a message are reported once. `{ minimum: 5, maximum: 9, 'x-minimum-message': 'low', 'x-maximum-message': 'high' }` now reports "high" for 10, where it used to report "low" for any failure.

## 0.15.1

### Patch Changes

- [#181](https://github.com/nakita628/truth/pull/181) [`8eca4c5`](https://github.com/nakita628/truth/commit/8eca4c56a9bec85470a5ae5a7ee4a99490331fd9) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a required key named like an `Object.prototype` member (`toString`, `constructor`, …) is now checked as an own key, so `{ type: 'object', required: ['toString'] }` refuses `{}` as Zod, Valibot and Effect do. It used to pass, because ArkType found the inherited member.

## 0.15.0

### Minor Changes

- [#178](https://github.com/nakita628/truth/pull/178) [`f0f9374`](https://github.com/nakita628/truth/commit/f0f9374e94c6ee4a24fcc7dffc6743bfc0a28ddd) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot and ArkType: `additionalProperties` beside `allOf` / `anyOf` / `oneOf` is now applied, holding the keys the node's own `properties` and `patternProperties` leave, as JSON Schema reads it. It used to be ignored, so `{ allOf: [...], additionalProperties: false }` accepted any key. Breaking: data that used to validate can now be rejected. For example, `allOf: [{ $ref: Base }], additionalProperties: false` now refuses the keys of `Base` that the node's own `properties` do not name, as the spec says. Effect is unchanged ([#177](https://github.com/nakita628/truth/issues/177)).

## 0.14.6

### Patch Changes

- [#174](https://github.com/nakita628/truth/pull/174) [`f31166c`](https://github.com/nakita628/truth/commit/f31166cc48b58d837e85d474eb10392d8b5741db) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: `patternProperties` patterns and the evaluated-key checks for `additionalProperties` / `unevaluatedProperties` are now built like the string `pattern` keyword, so `\p{…}` and braced hex escapes get the `u` flag and match. So is ArkType's string `pattern` with an `x-pattern-message`. ArkType's index-signature keys beside an `allOf` are unchanged.

## 0.14.5

### Patch Changes

- [#172](https://github.com/nakita628/truth/pull/172) [`689e5ae`](https://github.com/nakita628/truth/commit/689e5aeab889b36532495ee66addbf3e06e72d52) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: `propertyNames` now checks the keys. A key schema with no type (`{ pattern }`, `{ minLength }`, members of an `anyOf` / `oneOf` / `allOf`) is read as a string schema instead of `Type.Any()`, an `enum` / `const` keeps only its string values, and `propertyNames: false` or a key enum with no string value emits `Type.Never()`.

## 0.14.4

### Patch Changes

- [#169](https://github.com/nakita628/truth/pull/169) [`dfd5988`](https://github.com/nakita628/truth/commit/dfd5988c35e81d31212a1ba3d870d459c44d9818) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: an object with no `properties` (a record from an `additionalProperties` schema included) keeps `minProperties`, `maxProperties`, `dependentRequired`, `dependentSchemas` and `if` / `then` / `else` instead of dropping them. `{ type: 'object', additionalProperties: true }` is now an open object (`z.looseObject({})`, `v.looseObject({})`, `Schema.Record(Schema.String, Schema.Unknown)`, `type({})`) rather than any value; like every Zod and Valibot object, it drops the keys those libraries strip (`__proto__`, and in Valibot `constructor` and `prototype`), which key counts then do not see ([#130](https://github.com/nakita628/truth/issues/130)). ArkType keeps undeclared keys whenever a check reads them, and Effect keeps them for `dependentSchemas`, as the other targets do. TypeBox and Yup are unchanged.

## 0.14.3

### Patch Changes

- [#165](https://github.com/nakita628/truth/pull/165) [`210b63d`](https://github.com/nakita628/truth/commit/210b63d8b51bcc3b2c4b55a2cdc1fcf04edc0f51) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: an object default's properties and an array default's items are now read against the node TypeBox emits for them, so a property or item of several types (`['integer', 'string']`, emitted as `Type.String`) gets the default `"5"` that `Value.Default` fills and the check accepts, rather than `5`.

## 0.14.2

### Patch Changes

- [#163](https://github.com/nakita628/truth/pull/163) [`d2551fb`](https://github.com/nakita628/truth/commit/d2551fb27a99752ac52f913f2053fb76f3509885) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: `Type.Integer` and `Type.Number` now carry the range of an `int32`, `uint32`, `float` or `float32` format as `minimum` / `maximum`, so they reject what the other targets reject. Where the schema's own bound on a side is looser, the format's bound replaces it, and an out-of-range value reports `x-error-message` rather than that bound's message. `Value.Create` now starts such a field at the format's minimum when the schema sets no lower bound of its own.

## 0.14.1

### Patch Changes

- [#160](https://github.com/nakita628/truth/pull/160) [`7e03667`](https://github.com/nakita628/truth/commit/7e03667872807ecce5572a661b5194931324abb8) Thanks [@nakita628](https://github.com/nakita628)! - A `__proto__` key in metadata schema-truth writes into generated code (`examples`, `externalDocs`, `.meta(...)`, `v.metadata(...)`, `.annotate(...)` and TypeBox metadata options) is now written as a computed key, so it stays an own property instead of setting the object's prototype. Defaults and schema property names are unchanged.

## 0.14.0

### Minor Changes

- [#153](https://github.com/nakita628/truth/pull/153) [`1eae6ce`](https://github.com/nakita628/truth/commit/1eae6cebf6ca3a45bb7791a0c331a2f7855d0d9d) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a `prefixItems` tuple now follows JSON Schema 2020-12. Its positions are optional, the elements after it are open unless `items` or `unevaluatedItems` holds them (`false` closes the tuple), and `minItems`, `maxItems`, `uniqueItems`, `contains` and `x-items-message` beside it apply. A wire parameter array or tuple inside a scope (without `null` or `style` serialization) now resolves the scope's aliases.

## 0.13.6

### Patch Changes

- [#144](https://github.com/nakita628/truth/pull/144) [`1705f55`](https://github.com/nakita628/truth/commit/1705f5577fe6bd83cbc4ca5c4ee3e51259e73a6b) Thanks [@nakita628](https://github.com/nakita628)! - Keep a keyword-only `allOf` member's custom message when it is folded into a sibling. On an equal bound, length, pattern or `multipleOf`, a sibling without its own message for that keyword takes the member's, and a member that tightens a length no longer keeps the sibling's message for the looser one. A member's `x-error-message` now reports the checks it adds instead of being dropped, and leftover members with different messages are no longer merged into one check.

## 0.13.5

### Patch Changes

- [#142](https://github.com/nakita628/truth/pull/142) [`1c43d24`](https://github.com/nakita628/truth/commit/1c43d248c24a6c3a29e3b0d08509a27fa2c05ef6) Thanks [@nakita628](https://github.com/nakita628)! - Check `dependentRequired` and `dependentSchemas` with `Object.hasOwn` and a JSON-quoted key in Zod, Valibot, Effect and ArkType, and an undeclared `required` key the same way in Zod, Valibot and Effect. An entry named `toString` no longer applies to every object, and a key with `'` or `\` no longer emits a syntax error. Names the object drops before the check (`constructor`, `prototype` and `__proto__` in Valibot, `__proto__` in Zod) keep the `in` test, so a value that sends them is still accepted. An empty `dependentRequired` list no longer emits code that fails to parse, and the `if` schema in an `unevaluatedProperties` key check is now tested once per value instead of once per key.

## 0.13.4

### Patch Changes

- [#137](https://github.com/nakita628/truth/pull/137) [`2c2760f`](https://github.com/nakita628/truth/commit/2c2760fda691e1157e6315526ab9004812ab7f43) Thanks [@nakita628](https://github.com/nakita628)! - Ignore an `unevaluatedProperties` beside `additionalProperties` in Zod, Valibot, Effect and ArkType, as JSON Schema 2020-12 does: `additionalProperties` evaluates every remaining key, so `unevaluatedProperties: false` no longer closes such an object.

## 0.13.3

### Patch Changes

- [#133](https://github.com/nakita628/truth/pull/133) [`98dda66`](https://github.com/nakita628/truth/commit/98dda669800584079eb3d022883cdf6af291105a) Thanks [@nakita628](https://github.com/nakita628)! - Check more of a `propertyNames` schema in Zod, Valibot, Effect and ArkType: `pattern` together with `enum`, plus `const`, `minLength`, `maxLength`, and `propertyNames: false` (no key allowed). The key pattern gets the `u` flag that a Unicode escape needs, so `^\p{L}+$` matches letters.

## 0.13.2

### Patch Changes

- [#129](https://github.com/nakita628/truth/pull/129) [`6b907ae`](https://github.com/nakita628/truth/commit/6b907ae0e8baa81ceb7262ed80e8e4c691b318e5) Thanks [@nakita628](https://github.com/nakita628)! - Check `propertyNames` on an object that declares no `properties` and no `additionalProperties` schema (or `additionalProperties: true`) in Zod, Valibot, Effect and ArkType, which emitted an empty object that took any key.

## 0.13.1

### Patch Changes

- [#126](https://github.com/nakita628/truth/pull/126) [`b98d7d4`](https://github.com/nakita628/truth/commit/b98d7d46f0bfe17482fa42a9887a15575873731b) Thanks [@nakita628](https://github.com/nakita628)! - Read a TypeBox `default` by the node that is actually emitted. A union with a `format: bigint` member writes a number default for a member that takes it (`"5"` for a string member) instead of one `Type.BigInt` rejects. A node of several types writes it for the first type TypeBox emits (`type: ['integer', 'string']` is a `Type.String` with the default `"5"`), including through a `$ref`, a union member or an `allOf` member.

## 0.13.0

### Minor Changes

- [#123](https://github.com/nakita628/truth/pull/123) [`21b2491`](https://github.com/nakita628/truth/commit/21b2491536dc60bc3c2d061e0ad92527dc2ed101) Thanks [@nakita628](https://github.com/nakita628)! - Decode an `int64`, `uint64` or `bigint` integer on the TypeBox wire of a text-slot parameter with `BigInt`, as the other generators' wires do, and check the `int64` / `uint64` range. The decoded type of such a parameter changes from `number` to `bigint`, text beyond the safe integer range is accepted rather than rejected, the text grammar is a sign and digits (`007` is accepted, as the other generators accept it), and a default is written in digits (`1e21` no longer becomes the text `1e+21`). A TypeBox body field of `int64` / `uint64` is still a `Type.Integer`.

## 0.12.2

### Patch Changes

- [#120](https://github.com/nakita628/truth/pull/120) [`82c50d8`](https://github.com/nakita628/truth/commit/82c50d850874c414ee7fe8fc1fd71197b4e866d7) Thanks [@nakita628](https://github.com/nakita628)! - Check the range of an `int32`, `uint32`, `float` or `float32` format on the TypeBox wire of a text-slot parameter, so `?n=3000000000` no longer passes an `int32` parameter. As with `z.float32()`, the `float32` bound is the double nearest its largest value, so text such as `3.4028235E38` is rejected. An empty `x-error-message` no longer empties the wire's range messages.

## 0.12.1

### Patch Changes

- [#118](https://github.com/nakita628/truth/pull/118) [`4e416e2`](https://github.com/nakita628/truth/commit/4e416e261730ead6625c5ead923f7567e9f26c2a) Thanks [@nakita628](https://github.com/nakita628)! - A TypeBox `boolean` / `number` / `integer` parameter read from text, and every `date` node, now keeps its `description`, `examples` (as wire text), `deprecated`, `externalDocs`, `readOnly` and `writeOnly` on the inner `Type.String`. It also keeps a non-empty `x-error-message` / `x-pattern-message` as `errorMessage`.

## 0.12.0

### Minor Changes

- [#115](https://github.com/nakita628/truth/pull/115) [`6655334`](https://github.com/nakita628/truth/commit/66553348bc7690175bd7a39dff96339a2f1b9174) Thanks [@nakita628](https://github.com/nakita628)! - Valibot wire parameters are fully documented on the input side (`@valibot/to-json-schema` with `typeMode: 'input'`). A pipe that reads text through a transform now starts with `v.metadata(...)` holding the spec's own schema. This covers arrays, nullable parameters, booleans, literals, 64-bit integers and parameter objects. Number pipes also carry `format`, `description`, `examples` and `deprecated`.

## 0.11.0

### Minor Changes

- [#111](https://github.com/nakita628/truth/pull/111) [`20ebf40`](https://github.com/nakita628/truth/commit/20ebf40225ac1915d92c0429fa5704d2ecac0cbc) Thanks [@nakita628](https://github.com/nakita628)! - A `discriminator` member that no `mapping` entry names, has no `const` / `enum` of its own, and whose schema name is already a `mapping` key for another schema now keeps no discriminator constraint, instead of taking that name (or, inside an ArkType `scope` / TypeBox `Type.Cyclic`, the local alias such as `CompoundFilterSchema`) as its value.

## 0.10.0

### Minor Changes

- [#108](https://github.com/nakita628/truth/pull/108) [`deb6978`](https://github.com/nakita628/truth/commit/deb69785651a44c5273f2cedc8c906799e4d182f) Thanks [@nakita628](https://github.com/nakita628)! - A `discriminator` member that no `mapping` entry names now takes the values its own discriminator property is held to (`const` or `enum` strings) instead of its schema name, in every generator, less any value another member, a mapping key or another member's schema name also claims, and falls back to the schema name when none is left. This departs from the OpenAPI specification's implicit mapping on purpose: a document such as OpenAI's `CompoundFilter`, whose member declares `type: { enum: [eq, ne] }`, now validates as intended, and ArkType no longer throws at load.

## 0.9.5

### Patch Changes

- [#104](https://github.com/nakita628/truth/pull/104) [`e07eb5d`](https://github.com/nakita628/truth/commit/e07eb5d4a4fae060a76fcfbf33364bf345d21da8) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: inside a `scope`, a `prefixItems` tuple is now a definition (`["A"]`) instead of the global `type(["A"])`, which could not resolve the scope's aliases, and a `$ref` beside `type: 'array'` emits `"A[]"` instead of `"A".array()`, which threw a `TypeError` when the module loaded.

## 0.9.4

### Patch Changes

- [#99](https://github.com/nakita628/truth/pull/99) [`3711c85`](https://github.com/nakita628/truth/commit/3711c85e8a85703cd6e92f0c88cec6b4236504d0) Thanks [@nakita628](https://github.com/nakita628)! - `allOf` bound folding now keeps the stricter of a member's `minimum` and numeric `exclusiveMinimum` (and of `maximum` and `exclusiveMaximum`) instead of only the exclusive one: `allOf: [{ type: 'number', minimum: 0 }, { minimum: 10, exclusiveMinimum: 5 }]` emits `z.number().min(10)` rather than `.gt(5)`, which accepted `7`. Every target is affected. The member's custom message carries over to whichever bound wins.

## 0.9.3

### Patch Changes

- [#97](https://github.com/nakita628/truth/pull/97) [`b08e71a`](https://github.com/nakita628/truth/commit/b08e71a6734930e35db3ea53dd0403203aec874c) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: a quoted union that is an operand of `[]` or `&` is now combined at runtime instead of being glued into one string: an array of an enum or a nullable item emits `type("'a' | 'b'").array()` instead of `"'a' | 'b'[]"`, which ArkType read as `'a' | ('b'[])`, and an `allOf` of unions emits `type("string | number").and("string | number")` instead of a string that read as `string | (number & string) | number`. A union rest after `prefixItems` no longer throws `Spread element must be an array` when the module loads.

## 0.9.2

### Patch Changes

- [#92](https://github.com/nakita628/truth/pull/92) [`5168285`](https://github.com/nakita628/truth/commit/5168285d5493ef37d514532377510452b0dca6b2) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: `unevaluatedProperties` on an object now counts a key that its `if` / `then` / `else` or a `dependentSchemas` entry declares as evaluated where that branch applies: `if` and `then` keys when `if` passes, `else` keys when it fails, and a `dependentSchemas` entry's keys when its key is present. So `{ "a": 1, "b": 2 }` is no longer refused when `dependentSchemas.a` declares `b`. `additionalProperties` still reads only the object's own `properties` and `patternProperties`.

## 0.9.1

### Patch Changes

- [#89](https://github.com/nakita628/truth/pull/89) [`d176510`](https://github.com/nakita628/truth/commit/d1765102ad2559a57bf59975764050c8e9c84e23) Thanks [@nakita628](https://github.com/nakita628)! - Zod, Valibot, Effect and ArkType: a `propertyNames` `enum` with no string member, such as `[]`, now emits `Object.keys(…).length===0`, and one with non-string members looks a key up only among its strings. The emitted `[].includes(key)` or number-array lookup failed to type-check (TS2345).

## 0.9.0

### Minor Changes

- [#85](https://github.com/nakita628/truth/pull/85) [`9bf2913`](https://github.com/nakita628/truth/commit/9bf2913ce39aefc808cceb946142cc597d9c050d) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: an integer with `format: bigint` no longer carries its `default`, on the node or beside a `$ref` or `allOf` to one (a parameter read from text keeps it as its text). A bigint `default` made the schema throw in `JSON.stringify`, so OpenAPI emission, Fastify route schemas and Ajv could not use it. `Value.Default` now leaves such a field empty, and a required key with such a default is no longer `Type.Optional`, so input that omits it fails `Value.Check`.

### Patch Changes

- [#82](https://github.com/nakita628/truth/pull/82) [`c4eabb4`](https://github.com/nakita628/truth/commit/c4eabb449511227067b25da1f42af95f66f6edf3) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: a `number` read from text (query, path, header, cookie) now rejects text that overflows to `Infinity`, such as `1e999`, and an `integer` read from text rejects text beyond the safe integer range, such as `9007199254740993`, which `Number` would round, as Zod, Valibot, Effect and ArkType already do. This includes an `int64`, `uint64` or `bigint` integer, which the TypeBox wire decodes to a `number`.

## 0.8.17

### Patch Changes

- [#79](https://github.com/nakita628/truth/pull/79) [`45d4530`](https://github.com/nakita628/truth/commit/45d45304517d7758a2b12be622c7785d22739bf8) Thanks [@nakita628](https://github.com/nakita628)! - Emit the TypeBox pattern of a boolean read from text (a query, path, header, cookie or form field) as a string that spells both cases of each letter, so the schema serializes to JSON Schema and an OpenAPI document shows the pattern instead of `{}`. The accepted spellings are unchanged.

## 0.8.16

### Patch Changes

- [#76](https://github.com/nakita628/truth/pull/76) [`235f3ac`](https://github.com/nakita628/truth/commit/235f3ac05b5b0b6e074d9decc3b543c4d1f95ca3) Thanks [@nakita628](https://github.com/nakita628)! - Valibot: annotate an `integer` / `number` parameter read from wire text with `v.metadata({ type, ...bounds })`, so a JSON Schema converter that documents the input side (`@valibot/to-json-schema` with `typeMode: 'input'`, as hono-openapi uses it) describes it as the spec's `integer` / `number` with its bounds, not only as a `string` with a `pattern`. Validation is unchanged.

## 0.8.15

### Patch Changes

- [#71](https://github.com/nakita628/truth/pull/71) [`29d9339`](https://github.com/nakita628/truth/commit/29d9339cee2f6fed729b259dff93a23b289f9741) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: inside `scope({...})` (a document with `$defs`, or an oas-truth `$ref` cycle), an array whose items are a tuple or object definition is now the tuple expression `[items, "[]"]` instead of the global `type(items).array()`, which could not resolve the scope's aliases. oas-truth keeps the schema name (`'CompoundFilter'`) as the implicit discriminator value of a member of a cycle, instead of its scope alias.

## 0.8.14

### Patch Changes

- [#68](https://github.com/nakita628/truth/pull/68) [`2a21bc5`](https://github.com/nakita628/truth/commit/2a21bc52f709d3fca87bf611e2c96dca18aa6e16) Thanks [@nakita628](https://github.com/nakita628)! - Spell an int64 or bigint `default`, `enum` member and `const` of `1e21` or more in digits (`1000000000000000000000n`, not the unparsable `1e+21n`), and drop a fractional default there. Zod, Valibot, Effect and ArkType now check `minimum` together with a numeric `exclusiveMinimum` (and `maximum` with `exclusiveMaximum`) instead of dropping the exclusive bound. A `default` beside a `$ref`, `allOf` or nullable `anyOf` whose target is a 64-bit or bigint integer is written as a bigint in Zod, Valibot, Effect and TypeBox, so TypeBox's `Value.Default` no longer fills a number that `Type.BigInt` rejects; such a TypeBox schema no longer goes through `JSON.stringify`.

## 0.8.13

### Patch Changes

- [#65](https://github.com/nakita628/truth/pull/65) [`ccaeb57`](https://github.com/nakita628/truth/commit/ccaeb572d5d3b137e9bb2bc1aec0f20fcd20ca73) Thanks [@nakita628](https://github.com/nakita628)! - ArkType: write a union with a member that is not a string literal, such as a nullable enum, another way past 12 members, so a nullable enum of 12 to 16 values no longer fails to type-check with TS2589.

## 0.8.12

### Patch Changes

- [#61](https://github.com/nakita628/truth/pull/61) [`8e4d8c3`](https://github.com/nakita628/truth/commit/8e4d8c3e504febad405acf8ccb9a155d324f9914) Thanks [@nakita628](https://github.com/nakita628)! - Stop emitting `[].includes(key)`, which does not type-check, when an object's undeclared-key check has no property name to look up. When no property or pattern covers any key, every target now checks `Object.keys(…).length === 0` or holds each of `Object.values(…)` to the extra-key schema, so the Effect output for `{ "type": "object", "properties": {}, "additionalProperties": false }` type-checks.

## 0.8.11

### Patch Changes

- [#54](https://github.com/nakita628/truth/pull/54) [`3a25e86`](https://github.com/nakita628/truth/commit/3a25e86871e26d0638950a6563283affaedcf183) Thanks [@nakita628](https://github.com/nakita628)! - For `format: bigint`, `int64` and `uint64` in Zod, Valibot, ArkType and Effect, a fractional bound is rounded and a fractional `multipleOf` reduced to an integer, so the generated module no longer throws a `RangeError` (or fails to parse) on load. A zero `multipleOf` is left out, and a negative one is checked by its absolute value (in TypeBox too).

## 0.8.10

### Patch Changes

- [#50](https://github.com/nakita628/truth/pull/50) [`e2371e6`](https://github.com/nakita628/truth/commit/e2371e6d4ccf257ab02c0713bb76581418ad10e9) Thanks [@nakita628](https://github.com/nakita628)! - Emit numeric `exclusiveMinimum`, `exclusiveMaximum` and `multipleOf` on TypeBox's `Type.BigInt`, and write its bounds as integer numbers instead of `BigInt(<number>)`, which threw on a fractional bound when the generated module loaded. A fractional bound rounds to the integer that admits the same bigints (`minimum: 0.5` becomes `minimum:1`), and the schema stays serializable. A fractional `multipleOf` reduces to the integer divisor that admits the same bigints (`2.5` becomes `5`), and a non-finite bound or a divisor a number cannot hold exactly is left out.

## 0.8.9

### Patch Changes

- [#45](https://github.com/nakita628/truth/pull/45) [`d6ab264`](https://github.com/nakita628/truth/commit/d6ab2641fe905340c1eeaa3a6171a09939636a6d) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: honor a draft-04 boolean `exclusiveMinimum` / `exclusiveMaximum` outside a parameter. `{ minimum: 0, exclusiveMinimum: true }` now emits `Type.Integer({exclusiveMinimum:0})` instead of `Type.Integer({minimum:0})`, which accepted `0`. Its message is `x-exclusiveMinimum-message` / `x-exclusiveMaximum-message`, as in a parameter and in the other targets.

## 0.8.8

### Patch Changes

- [#41](https://github.com/nakita628/truth/pull/41) [`fdc1341`](https://github.com/nakita628/truth/commit/fdc13417a12ae49a8d7df7bc8334698119443caf) Thanks [@nakita628](https://github.com/nakita628)! - Return types are inferred instead of declared. `oas-truth` no longer exports the `Result` type: `parseOpenAPI` still resolves to `{ ok: true, value } | { ok: false, error }`, now inferred from its returns, so code that imported `Result` should use `Awaited<ReturnType<typeof parseOpenAPI>>` or its own alias. `isOpenAPIInput` and the `OpenAPIInput` type are removed too (the input type is `Parameters<typeof parseOpenAPI>[0]`): `parseOpenAPI` still rejects an unsupported string with `{ ok: false, error }`, so pass the value to it and read the result. The emitted code does not change.

## 0.8.7

### Patch Changes

- [#38](https://github.com/nakita628/truth/pull/38) [`b38c595`](https://github.com/nakita628/truth/commit/b38c595a22e6d6443f0d0a11873082b744479480) Thanks [@nakita628](https://github.com/nakita628)! - TypeBox: a number or integer read from text (query, path, header, cookie, form field) now carries its wire `pattern` as a string, so the schema serializes as valid JSON Schema, and checks its `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` and `multipleOf` with `Type.Refine`.

## 0.8.6

### Patch Changes

- [#34](https://github.com/nakita628/truth/pull/34) [`64fba0e`](https://github.com/nakita628/truth/commit/64fba0e31ae49d00afaeaeb9c7fe93fcad0d28ba) Thanks [@nakita628](https://github.com/nakita628)! - Zod: read an `integer` / `number` parameter from wire text with `z.preprocess` instead of a `z.string().regex(...)` pipe, so a JSON Schema converter that documents the input side (hono-openapi's `validator`) describes it as the spec's `integer` / `number` with its bounds again, not as a `string` with a `pattern`. The strict text check is unchanged.
