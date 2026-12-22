---
'oas-truth': minor
---

**Breaking:** the type exported beside a component is named after its key: `export type User=z.infer<typeof UserSchema>`, and `UserParams`, `UserHeader`, `UserMediaType` beside `UserParamsSchema`, `UserHeaderSchema`, `UserMediaTypeSchema`. The `typeAlias` option is removed, as this is what `typeAlias: 'key'` wrote. A name the library's import takes still gets `Type` after it (`CompileType` in TypeBox).

The type a cycle's annotation names is that type, `Node`, no longer `NodeType`: with `exportTypes` it is the one exported (`export type Node={…}`), in place of a second type inferred from the schema. `ComponentAdapter.renderTypeInfer` takes the type name as its second argument.
