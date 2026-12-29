---
'schema-truth': minor
'oas-truth': minor
---

**Breaking:** a type named after a global type of the web platform has `Type` after it, as one named after an ECMAScript global does since #846. These are the 71 names that both TypeScript's DOM library and Node.js's declarations (`@types/node`) declare, such as `Request`, `Response`, `Headers`, `File`, `Blob`, `URL`, `Event`, `AbortSignal`, `ReadableStream` and `TextEncoder`, and they are exported as `WEB_GLOBAL_TYPE_NAMES`. A schema or component named `Response` exports `ResponseType`, so code a host keeps beside the schemas, such as a request handler, reads the global `Response`. Browser-only DOM types (`Document`, `Element`, `Node`, `Location`, …) keep their names.
