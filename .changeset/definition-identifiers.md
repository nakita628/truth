---
'schema-truth': patch
---

Name a definition or a `title` that is no identifier so that the generated code parses. `user-name`
gave `const User-nameSchema` and `404` gave `const 404Schema`, which the CLI refused as a syntax
error. They are `UserNameSchema` and `_404Schema` now, as they were with the `openapi` option.
