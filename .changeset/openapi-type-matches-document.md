---
'oas-truth': minor
---

Make the `OpenAPI` type say what `parseOpenAPI` returns. `paths` and an operation's `responses` are optional, as they are in OpenAPI 3.1, and a key of `paths` is a path (`/...`, a `PathItem`) or a specification extension (`x-...`, `unknown`), so a document with `x-an-extension: null` under `paths`, with only `webhooks`, or with an operation that declares no responses no longer breaks code that trusted the type. Breaking for type checking only: read `paths ?? {}` and `responses ?? {}`, and take path items through keys that start with `/`. The returned document is unchanged.
