---
'schema-truth': minor
---

Add `schemaToZodParts`, `schemaToValibotParts`, `schemaToEffectParts`, `schemaToTypeboxParts` and `schemaToArktypeParts`, and the `SchemaParts` type they return. Each gives a document as the parts of its module: the comment blocks, the import line, the declarations the root reads, the root's declaration and its expression, and the type export. A caller that lays out a module of its own takes the root's expression and declares it itself, where it had to read it back out of the text `schemaTo<Lib>` returns. `schemaTo<Lib>` joins the same parts, so what it returns is unchanged.
