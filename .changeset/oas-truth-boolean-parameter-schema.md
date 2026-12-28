---
'oas-truth': minor
---

Read a parameter whose `schema` is a boolean, which OpenAPI 3.1 allows. `resolveParameter` returned `{ ok: false, error: 'Not a Parameter Object' }` for `schema: true` and `schema: false`, so a host that skips what does not resolve dropped the parameter, and a route took a request without a required one ([#824](https://github.com/nakita628/truth/issues/824)). `true` takes any value, as `{}` does, and `false` takes none. `makeParametersDeclarations` declares such a parameter, and a path item or a callback writes the schema of an inline one, where it left the boolean itself.

`Parameter['schema']` is `Schema | boolean` now, and `toExpression` and `toExpressionParts` of a `ComponentAdapter` take either. The type change breaks code that reads the `schema` of a parameter as an object without narrowing out the boolean, and a host's own adapter whose `toExpression` takes a `Schema` alone, so this is a `minor` while the version is 0.x.
