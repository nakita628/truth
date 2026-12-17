---
'oas-truth': patch
---

`parseOpenAPI` refuses a TypeSpec program with more than one `@service`, with an `error` that names the services. TypeSpec emits one document per service, and the first one came back as the program's document, so a caller that regenerates from it took the other services' operations for deleted (#621).
