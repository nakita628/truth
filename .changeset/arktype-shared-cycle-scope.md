---
'oas-truth': patch
---

ArkType: the members of a `$ref` cycle share one `scope` in the module `makeSchemasCode` writes. Each member built the whole scope for itself (`export const ASchema=scope({...}).export().ASchema`), so a cycle of 13 schemas was built 13 times: on the Figma API schemas that alone took more than 2.6 GB. The scope is now declared once, ahead of its first member, and each member selects its entry (`const ACycle=scope({...}).export()`, `export const ASchema=ACycle.ASchema`).

A declaration from `makeSchemaDeclarations` keeps `code` as it was, for a file of its own, and gains `shared` (`name`, `container`, `code`) for a host that writes one module. A cycle of one member is unchanged.
