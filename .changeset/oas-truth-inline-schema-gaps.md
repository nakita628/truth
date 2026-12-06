---
'oas-truth': patch
---

Inline schemas (headers, parameters, media types and `makeSchemaReplacements`) render a `$ref` by its collision rename, as component declarations do; a discriminator member that is a component alias takes the own values of the schema it names; and a header or parameter given by `content` is declared from the schema of its media type, its JSON text parsed before the check, for the libraries that can parse it (Zod, Valibot, ArkType, Effect). `ToExpressionOptions` gains `contentType` and `ComponentAdapter` gains `readsContentType`.
