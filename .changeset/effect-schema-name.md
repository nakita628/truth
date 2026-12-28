---
'schema-truth': patch
---

Effect: declare a definition named `Schema` as `SchemaSchema`. The module declared `const Schema`
beside `import { Schema } from "effect"`, which is a syntax error.
