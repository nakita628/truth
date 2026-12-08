---
'schema-truth': patch
---

On the string wire, Valibot spells an array default element by element, each for the reader at its position: as its text where that reader reads text, and as itself where the reader takes the value (`x-coerce: false`) or where the text would read as another member of a union or enum. A tuple whose positions read the wire differently could not fill in its default, and `items: { anyOf: [{ const: '1' }, { const: 1 }] }` with `default: [1]` read as `['1']`.
