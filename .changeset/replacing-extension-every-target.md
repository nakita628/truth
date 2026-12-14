---
'schema-truth': minor
'oas-truth': minor
---

Give every target a code extension that replaces the schema of the node it sits on, named after the library's own concept and read only with `unsafeCodeExtensions: true`. Effect Schema and TypeBox read `x-codec`, as Zod does; Valibot and ArkType have no codec, so a complete `x-transform` (`v.pipe(v.date(), v.transform(...))`) and a complete `x-morph` (`type("Date").pipe(...)`) replace the node. A bare `v.transform(...)` action and an ArkType chain fragment that starts with a dot are appended as before. Zod now reads `x-codec` on any node (an object, an array). `schemaToTypebox` takes `unsafeCodeExtensions`, and oas-truth's TypeBox adapter hands it on.
