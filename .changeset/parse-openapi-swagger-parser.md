---
'oas-truth': minor
---

`parseOpenAPI` hands back what swagger-parser's `bundle()` returns, and nothing more. Two things it did on top are gone:

- An OpenAPI 3.2 document is refused, as swagger-parser refuses it (`Unsupported OpenAPI version: 3.2.0. ...`). It used to be bundled as 3.1.2 and handed back as 3.2.
- A `$ref` that names no component (a pointer into `paths`, or inside a component schema such as `#/components/schemas/Account/definitions/status`) is left as it is written. It used to be replaced by the schema it names or declared as a component of its own.
