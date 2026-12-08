---
'oas-truth': patch
---

`parseOpenAPI` reads an OpenAPI 3.2 document. It used to stop with `Unsupported OpenAPI version: 3.2.0`, because swagger-parser's list of versions ends at 3.1.2.
