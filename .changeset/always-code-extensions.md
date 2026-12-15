---
'oas-truth': minor
---

Every adapter now reads schema-truth's code extensions (`x-codec`, `x-transform`, `x-pipe`, `x-refine`, ...) without an opt-in, and no longer writes the `// @generated-with-unsafe-code-extensions` marker. `makeAdapter` takes the library alone: the `unsafeCodeExtensions` option and the `AdapterOptions` type are removed.
