---
'oas-truth': minor
---

**Breaking:** given the document's `components`, a schema's type no longer takes the name of the constant a parameter, a header or a media type is declared as. The schema `UserParamsSchema` exported its type as `UserParamsSchema`, the constant of the parameter `User`, so a host that re-exported the two modules together got TS2308. The type is now `UserParamsSchemaType`, and likewise `FooHeaderSchemaType` beside the header `Foo` and `JsonMediaTypeSchemaType` beside the media type `Json`. A schema key that spells one of those constants without its `Schema` (`UserParams`) still declares the same constant as that parameter, header or media type: the README says to name one of the two otherwise, since a reference to either is named from its key.
