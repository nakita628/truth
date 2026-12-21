---
'schema-truth': minor
---

New export `analyzeGraph(nodes, edgesOf)`: the strongly connected components of a graph, dependency-first, and the members of each recursive one. The definitions on a `$ref` cycle are found with it, so every one of them is found whatever order the document reads them in. For ArkType that changes two things a document could get one way or the other by the order of its properties: a union its members reach again only through another definition is now always written ahead of the other scope entries, and with `readonly` every definition on a cycle is left out of the readonly thunk.
