---
'oas-truth': minor
---

**Breaking:** the type exported beside a component schema keeps apart from the names the other kinds' declarations export. A schema `ErrorResponse` beside the response `Error` (declared as `ErrorResponse`) exports `ErrorResponseType`, and a schema `UserParams` beside the parameter `User` exports `UserParamsType`, so a host that writes each kind to a module of its own and re-exports them together no longer gets TS2308. `makeSchemasCode` reads the components it is given. `makeSchemaDeclarations` reads them from its new `components` option.
