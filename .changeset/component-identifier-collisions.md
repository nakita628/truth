---
'oas-truth': patch
---

Keep two components of one kind apart when their keys read as one identifier: `components.parameters` with both `id` and `Id` now declares `IdParamsSchema` and `Id2ParamsSchema` instead of `IdParamsSchema` twice. The same holds for responses, headers, request bodies, examples, links, callbacks, path items, media types and security schemes, the way `components.schemas` already did; `makeSchemaIdentifiers(components.<kind>)` gives the name of each key.
