---
'schema-truth': patch
---

- **Zod, Valibot and Effect, declared types:** a `type: date` node is declared as `globalThis.Date`, so a schema named `Date` no longer shadows it in a recursive schema's type.
- **ArkType, scope:** a `type: date` node in a scope checks `["instanceof", globalThis.Date]`, since a `$defs` entry named `Date` takes over the `"Date"` keyword there.
- **Effect, `allOf` merge:** decoded members are merged by defining each own key, so an own `__proto__` key is kept rather than run through the setter.
