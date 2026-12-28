---
'oas-truth': patch
---

Leave out the `$defs` and `definitions` an inline schema carries, as a component's are left out
already. Each was declared where an expression belongs, so a parameter, header, media type, request
body or response with such a schema did not parse. So did a query parameter that refers to a component
that carries them.
