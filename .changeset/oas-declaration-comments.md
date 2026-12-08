---
'oas-truth': patch
---

Parameter, header and media type declarations carry the comment lines schema-truth writes for them, as component schemas do: the `// ⚠️ enum member … is never read from the wire` note of a wire enum or union, and TypeBox's `// FIXME` for a keyword it does not enforce. They were dropped, so the generated file gave no sign of either.
