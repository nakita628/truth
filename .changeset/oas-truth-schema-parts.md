---
'oas-truth': patch
---

Take a schema from schema-truth as parts. An adapter called `schemaTo<Lib>`, dropped every line of the module that began with the word `import`, and matched `export const <Name> = ...` to find the expression. It reads the expression, the comment lines and the declarations from `schemaTo<Lib>Parts` now, and the generated code is the same. The one difference is a line of an expression that begins with the word `import`, which is no longer dropped: only an `enum` string that holds a line break writes such a line, with ArkType and Effect, and that code did not compile before either.
