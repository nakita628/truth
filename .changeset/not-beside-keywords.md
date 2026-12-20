---
'schema-truth': patch
---

Keep the keywords beside a `not` when no `type` sits among them: `properties`, `required` or an untyped `minLength` there were dropped, and the node was the `not` predicate alone, so `{ "properties": { "name": { "type": "string" } }, "required": ["name"], "not": { "type": "null" } }` took `{}`. Every target now checks them with the predicate; TypeBox, which does not enforce `not`, generates them.
