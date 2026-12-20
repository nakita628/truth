---
'oas-truth': patch
---

Read a response alias as the response it names. An entry of `components.responses` may be a Reference Object to another one, with a description of its own, and the bundle keeps it as written, so an operation's `200` named an alias with no `content`. Hosts read no body there and their generated validators dropped the response body, and `makeResponsesDeclarations` skipped the alias (#657). The new `resolveResponse` follows a response's references inside the document to the Response Object they name, with the description of the reference nearest the response, and reports a reference it cannot follow as `{ ok: false, error }`. `makeResponsesDeclarations` declares an alias, under its own name, as the response it names.
