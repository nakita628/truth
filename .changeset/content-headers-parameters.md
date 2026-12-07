---
'schema-truth': patch
'oas-truth': patch
---

A header or parameter given by `content` now reads the same in every slot. Inside a response, request body, path item or callback, a JSON `content` header or parameter is parsed before the check, as `components.headers` and `components.parameters` already parse it. A `content` entry that is a `$ref` to `components.mediaTypes` is resolved. A parameter whose `content` is not JSON is read as plain text, not split by its location's default style.
