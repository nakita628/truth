---
'oas-truth': patch
---

Match recursive object annotations to the generated validators when a schema has both named properties and schema-valued additional properties. Named fields keep their types, and the validator still checks additional values at runtime.
