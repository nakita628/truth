---
'oas-truth': minor
---

**Breaking:** a parameter, a header or a media type whose constant a schema already has is numbered, as two keys of one kind are. The schema `UserParams` and the parameter `User` both declared `UserParamsSchema`, which did not compile in one module and was ambiguous when the two modules were re-exported together. The parameter is now `User2ParamsSchema`, with the type `User2Params`, and likewise `Foo2HeaderSchema` and `Json2MediaTypeSchema`. The schema keeps its name, since every `$ref` to it names it. The builders read the schemas by the `identifiers` they are given, or by the ones `makeSchemaDeclarations` names them by.
