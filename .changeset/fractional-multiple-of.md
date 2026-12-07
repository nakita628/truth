---
'schema-truth': patch
---

- **Valibot and ArkType, fractional `multipleOf`:** a number node with a fractional step (`multipleOf: 0.1`) now accepts the values that are multiples of it in floating point, such as `0.3`, as Zod and Effect already do. ArkType threw on load for such a step (`%` takes an integer divisor), and Valibot's `v.multipleOf` rejected `0.3`. Such a step is now a float-tolerant check, so Valibot reports a `check` issue for it. A step binary holds exactly (`0.5`, `0.25`) keeps `v.multipleOf`. `@valibot/to-json-schema` cannot convert the check, so converting a Valibot schema with a step like `0.01` back to JSON Schema needs `errorMode: 'ignore'` or `'warn'`, as for the other `v.check` actions the generator emits.
