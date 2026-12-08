---
'schema-truth': patch
---

On the string wire, Valibot gives a union's number or boolean default as the value when an earlier member reads the default's text as another value, and lets the member the default is for take it. `anyOf: [{ type: 'string' }, { type: 'integer' }], default: 5` filled a missing parameter with `'5'`, and `anyOf: [{ type: 'boolean' }, { type: 'integer' }], default: 1` with `true`; both now give the default as written, as Zod and Effect do.
