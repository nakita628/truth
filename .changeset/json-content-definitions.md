---
'schema-truth': patch
---

Read the definitions of a schema whose root has a JSON `contentType` as values inside the JSON document, not as JSON text: `{"name":"abc"}` no longer fails a `$ref` to a string definition, and an integer definition no longer takes the JSON string `"5"`.
