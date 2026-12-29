---
'schema-truth': patch
'oas-truth': patch
---

A parameter read with a JSON `contentType` now reports text that is not JSON as an issue (Zod, Valibot, ArkType and Effect) instead of checking the raw text, so a schema that takes strings no longer lets malformed text through.
