# Schema Truth

**schema-truth** generates [Pydantic](https://pydantic.dev/docs/) models from a [JSON Schema](https://json-schema.org/) or [OpenAPI](https://openapis.org/) document. The generator is written in Rust, and what it writes is plain Pydantic: the generated file does not import `schema-truth`.

## Installation

```bash
pip install schema-truth "pydantic[email]>=2.14"
```

The generated models need Pydantic 2.14 or later, for [`MISSING`](https://pydantic.dev/articles/pydantic-v2-14-release). The `email` extra is only needed for a schema with `format: email`.

## Usage

```bash
schema-truth-pydantic path/to/input.{json,yaml} -o path/to/output.py
```

Or from Python, with the document as `json.load` reads it:

```python
from schema_truth import schema_to_pydantic

source = schema_to_pydantic({"title": "Tags", "type": "array", "items": {"type": "string"}})
```

A document it cannot read, or a `$ref` that names nothing in it, is a `ValueError`. A `$ref` to another file is not followed.

## Example

input:

```json
{
  "title": "User",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "email": { "type": "string", "format": "email" },
    "age": { "type": "integer", "minimum": 0 }
  },
  "required": ["name", "email"]
}
```

output:

```python
from typing import Annotated

from pydantic import MISSING, BaseModel, EmailStr, Field, StrictInt


class User(BaseModel):
    name: str
    email: EmailStr
    age: Annotated[StrictInt, Field(ge=0)] | MISSING = MISSING
```

`age` can be left out, and `null` is no age: that is what the schema says, and what `MISSING` says and `None` does not. A property that was left out is left out again when the model is written.

The output is formatted as `ruff format` and Black format it, sorted as `ruff check --select I` sorts it, and passes `mypy --strict`.

## What becomes what

| JSON Schema                                 | Pydantic                                                  |
| ------------------------------------------- | --------------------------------------------------------- |
| `object` with `properties`                  | a class, and one that inherits for `allOf` with a `$ref`  |
| `object` without                            | `dict[str, …]`                                            |
| `string`, `integer`, `number`, `boolean`    | `str`, `StrictInt`, `StrictFloat`, `StrictBool`           |
| `minimum`, `maxLength`, `pattern`, …        | `Annotated[…, Field(ge=…, max_length=…, pattern=…)]`      |
| `enum`, `const`                             | `Literal[…]`                                              |
| `anyOf`, `oneOf`                            | a union, with a `discriminator` where a property tells it |
| `nullable`, `"null"`                        | `… \| None`                                               |
| `additionalProperties`                      | `extra="forbid"`, or `extra="allow"`                      |
| `if`, `not`, `contains`, `dependentSchemas` | a check on the input, by a `TypeAdapter` or a validator   |
| `format: date-time`, `date`, `uuid`, `uri`  | `AwareDatetime`, `date`, `UUID`, `AnyUrl`                 |
| `format: int32`, `int64`, `uint32`, …       | `StrictInt` in the range of the format                    |
| `description`, `examples`, `deprecated`     | a docstring, or the arguments of `Field`                  |

Text is not converted into a number or a boolean, wherever the models are used: `"1"` is no integer. A date or a UUID is read from its text, so the models work as the body of a [FastAPI](https://fastapi.tiangolo.com/) route as they are.

## Where Pydantic differs from JSON Schema

The checks are Pydantic's own, and so are the messages. Where the two read a value differently, Pydantic decides:

- `1.0` is no `integer`.
- `date`, `date-time`, `time`, `duration`, `ipv4` and `ipv6` are also read from a number, and a date from digits: `1700000000` is a `date-time`. A `date-time` without an offset is refused, and a `time` without one is not.
- `uri` has to be absolute. `https://EXAMPLE.com` is written back as `https://example.com/`, and the domain of an `email` and the digits of a `uuid` in lower case.
- `byte`, and `contentEncoding: base64`, is decoded to `bytes`. Characters outside of the alphabet are skipped.
- `1 == True` in Python, so `const`, `enum` and `uniqueItems` do not tell the two apart.

And some things are decided here:

- A property that is `required` and has a `default` can be left out.
- A property the schema does not declare is dropped. It is kept with `additionalProperties: true`, and refused with `false`.
- A schema with `properties` and no `type` is an object.
- `unevaluatedProperties` beside `anyOf`, `if` or `dependentSchemas` knows the properties of every branch, not only of the one that applied.

## License

Distributed under the MIT License. See [LICENSE](https://github.com/nakita628/truth/blob/main/LICENSE) for more information.
