---
'schema-truth': minor
'oas-truth': minor
---

**Breaking:** a type named after a global type of TypeScript's ECMAScript library (`Record`, `Error`, `Date`, `Object`, …) has `Type` after it (`RecordType`), so it no longer hides the global type in its module. The Valibot code for a key check reads `Record<string,unknown>`, and a schema or component named `Record` gave a module that did not compile. This applies to the type a schema-truth document exports for its root and declares for a recursive definition, and to the type oas-truth exports beside a component (with `exportTypes`) or declares for a cycle. A name another component has already gets a number after it (`RecordType2`). `makeSchemaDeclarations` returns the name of that type as `typeName`, so a host that writes one file per schema imports the type under the name it is exported as.
