---
'oas-truth': patch
'schema-truth': patch
---

A `default` written beside a `$ref` to a component (`{ $ref: '#/components/schemas/Direction', default: 'right' }` where the enum is `Left | Right`) is read against that component, in component schemas, parameters, headers, media types and inline schemas, for every target. One the component does not take is left out: it was written as it stood, and the generated module did not type-check (`TS2769` in Zod). `oas-truth` hands the components to `schema-truth` as `definitions`, which reads them as it reads a document's own.
