---
'schema-truth': patch
---

ArkType: a missing property is filled with its `default`, as in Zod, Valibot and Effect. `{ type: 'object', properties: { page: { type: 'integer', default: 1 } } }` was `type({ "page?": "number.integer" })`, which read `{}` as `{}`; it is now `type({ page: ["number.integer", "=", 1] })`, which reads it as `{ page: 1 }`. A default in an `allOf` member of its own counts, an array or object default is made anew for each value, and on the string wire the default is the text its reader takes.

ArkType checks a default where the type is defined and throws when the type refuses it, so a default is written only when it is known to be a value of its node. A node with a keyword that is not worked out when generating (`pattern`, a string `format`, a union, an extension that transforms), or a wire value read two ways, keeps no default, as before. The README lists this.
