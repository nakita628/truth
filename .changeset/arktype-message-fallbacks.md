---
'schema-truth': patch
---

- **ArkType, message fallbacks:** an empty array, string-length or fractional-step message now counts as none, instead of an empty `must be  (was …)`. A string length bound no longer falls back to `x-required-message`. A bigint / int64 / uint64 bound reads its own per-keyword message and `x-error-message`. A count of one reads `1 item`.
