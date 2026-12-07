---
'schema-truth': patch
---

- **Every target, shadowed globals:** generated checks now read `Object`, `Array`, `Number`, `Math`, `String`, `BigInt`, `RegExp`, `Set` and `Map` through `globalThis`, and so do `Date`, `URL`, `JSON` and `Reflect`. This covers the shared helpers (`propertyNames`, unevaluated keys, `not`, wire readers, regex scopes) as well as each generator's own checks. A schema named after one of these (`export const Object = ...`) no longer shadows the global its own checks call.
