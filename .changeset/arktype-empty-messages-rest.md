---
'schema-truth': patch
---

- **ArkType, more message fallbacks:**
  - An empty message now counts as none in the remaining places: an untyped object-key check, `x-items-message` / `x-prefixItems-message`, `x-const-message`, `x-implication-message`, the `enum` message, `x-dependentRequired` / `x-dependentSchemas` / `x-then` / `x-else-message`. Before, it hid the fallback or wrote an empty error.
  - An array bound with no message of its own (item counts, `contains`, `uniqueItems`) falls back to `x-error-message`.
