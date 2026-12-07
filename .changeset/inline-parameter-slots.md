---
'oas-truth': patch
---

- **Inline parameters:** a parameter given by `schema` in a path item, callback or other inline slot now reads its text with its `in`, `style`, `explode` and `allowEmptyValue`, as the same parameter under `components.parameters` does. A typeless schema is read too, and a `$ref` when it names a component schema. `?ids=1,2` with `style: form, explode: false` is now read as `[1, 2]`.
- **TypeBox, `content` headers and parameters:** where the adapter cannot read a `content` header or parameter, an inline one now stays data, as it is left undeclared under `components`, instead of a schema that checks the raw text.
