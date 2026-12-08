---
'schema-truth': patch
---

On the string wire, ArkType reads a union in member order when a member is a `$ref` whose definition reads the text through a morph. The alias does not show the morph, so the union was written unordered (`"'1' | Num"`), and ArkType refused it as the scope was built: importing the generated module threw `An unordered union of a type including a morph and a type with overlapping input is indeterminate`.
