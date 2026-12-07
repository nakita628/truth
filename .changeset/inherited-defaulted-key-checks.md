---
'schema-truth': patch
---

Under `unevaluatedProperties: false`, an `if` that requires a defaulted key, or whose patterns match one, now leaves its branch keys unevaluated, as an `if` that declares that key already did. Before, it could accept a payload that JSON Schema refuses. A default from an `allOf` member or Zod's `x-prefault` counts too, and a `default` the generators drop no longer does. As before, a `then` / `else` key is refused even when the input sent the defaulted key itself: the check reads the value after defaults are filled in.
