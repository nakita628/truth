---
'schema-truth': patch
---

- **ArkType, default narrow messages:** the `x-startsWith` / `x-endsWith` / `x-includes`, item-count and `contains` defaults name only the requirement (`must be a string starting with "https://"`, `must be an array of at least 2 items`), not `must be must ...`. A numeric bound with an empty per-keyword message falls back to its default, and a numeric bound's message no longer falls back to `x-required-message`.
