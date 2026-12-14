---
'schema-truth': patch
---

Check `if` / `then` / `else` on a node that is not an object in Zod, Valibot, Effect Schema, ArkType and TypeBox. A conditional on a string, a number or an array was left out, so values the document refuses were accepted.
