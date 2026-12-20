---
'schema-truth': patch
---

Compare `uniqueItems` elements as JSON values. The Zod, Valibot and ArkType outputs held two equal objects or arrays apart, so a batch with the same line twice passed. Effect compared the elements after its structs dropped undeclared keys, so two lines that differ only in such a key were refused. Elements that reading may change are now compared as they were sent, before the array reads them (#641).
