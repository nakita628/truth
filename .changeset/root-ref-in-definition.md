---
'schema-truth': patch
---

Zod, Valibot, Effect, TypeBox and ArkType: `$ref: "#"` inside a definition names the document's root, as JSON Schema reads it. It was read as the definition itself, so with `$defs.Branch.properties.children.items = { $ref: "#" }` under a root `oneOf` of `Branch` and `Leaf`, a branch took only branches as children and refused a leaf. The root is now emitted as a declaration the definitions can name (`z.lazy(() => Node)`, `"Node[]"`, `Type.Ref('Node')`). A document whose definitions do not refer to the root is emitted as before.
