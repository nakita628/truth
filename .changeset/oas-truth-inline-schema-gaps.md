---
'oas-truth': patch
---

Inline schemas (headers, parameters, media types and `makeSchemaReplacements`) render a nested `$ref` by its collision rename, as component declarations do; a discriminator member that is a component alias takes the own values of the schema it names; and a header or parameter given by `content` is declared from the schema of its media type, a JSON parameter's text parsed before the check. `ToExpressionOptions` gains `contentType`.
