---
'schema-truth': minor
---

Zod, Valibot, Effect and ArkType: a `not` beside an `allOf`, an `anyOf` or a `oneOf` is checked. It was left out, so `{ "anyOf": [{ "type": "string" }, { "type": "number" }], "not": { "const": "a" } }` took `"a"`. The `not` holds for the value that was sent. Where the combinator may change that value (an object leaves out an undeclared key, an int64 is read into a bigint), the `not` is checked first and the input type of the schema is `unknown`.

Zod, Valibot, Effect, TypeBox and ArkType: an `if` / `then` / `else` with no `type` beside it holds for a value of any type. It held for an object alone, so `{ "enum": ["s", "xl"], "if": { "const": "s" }, "then": { "minLength": 2 } }` took `"s"`. Beside a combinator it also reports its `x-if-message`, `x-then-message` or `x-else-message`, which was lost there.

A query, header, path or cookie parameter is generated as before.

New export `isInputChecked(schema)`: whether a keyword beside a combinator may be checked on the input before the combinator reads it, which makes the input type `unknown`.

Zod's `x-catch` and Valibot's `x-fallback` stand in for a value that an `if` / `then` / `else` refuses, too. They were applied before the conditional was checked, so the value was refused.
