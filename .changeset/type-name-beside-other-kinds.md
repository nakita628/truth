---
'oas-truth': minor
---

**Breaking:** the type exported beside a component schema keeps apart from the constants of the other kinds that are values: a response, a request body, an example, a link, a callback, a path item and a security scheme. A schema `ErrorResponse` beside the response `Error`, which is declared as `ErrorResponse`, exports `ErrorResponseType`. A host that writes each kind to a module of its own and re-exports them together no longer gets TS2308 for that name. `makeSchemasCode` reads the components it is given, and `makeSchemaDeclarations` reads them from its new `components` option.
