---
'schema-truth': patch
---

Leave out of the generated code what a linter reports as unused or redundant: `unknown` in a declared intersection type (`_Tags & unknown` is `_Tags`), in Effect Schema the `unknown` member of a decoded intersection's guard, and the value of an entry loop that reads only the key (Zod, ArkType).
