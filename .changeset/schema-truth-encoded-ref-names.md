---
'schema-truth': minor
---

A `$ref` that writes a definition name percent-encoded (`#/$defs/My%20Pet`, RFC 6901 §6) now names that definition in every reader. Zod, Valibot, Effect, TypeBox and ArkType referenced `My20Pet`, which nothing declares, and the same went for a polymorphic base or a hoisted pointer whose name needs encoding; such a reference was also left out of the order of the declarations and of the search for cycles. A sequence that is no encoding (`100%`, `%ZZ`) is read as it is written, where a discriminator member, an OpenAPI component and a polymorphic base threw `URIError: URI malformed`. New export `safeDecode`.
