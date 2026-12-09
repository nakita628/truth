---
'oas-truth': patch
---

- **Inline parameters:** a parameter given by `schema` in a path item or callback now reads its text with its `in`, `style`, `explode` and `allowEmptyValue`, as the same parameter under `components.parameters` does. `?ids=1,2` with `style: form, explode: false` is read as `[1, 2]`.
- **TypeBox, `content` headers and parameters:** an inline header or parameter given by `content` stays plain data, its `$ref`s included, as it is left undeclared under `components`, instead of a schema that checks the raw text.
- An example's value or a Link Object is left as data whatever its keys are named, and a header or callback named `example`, `examples` or `links` is read as any other.
