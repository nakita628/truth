# Pydantic, in Rust

The Pydantic target is a package of its own: a generator in Rust, and the PyPI package around
it. Nothing of it is TypeScript, and `npm/schema-truth` knows nothing of it. What the two share
is the premise ([generators.md](./generators.md): idiom over uniformity, the library's own
checks and messages, deterministic output) and the inputs of the fixtures.

| Path                                              | What it is                                                                                           |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `shared/rust-schema-truth`                        | the generator: a JSON Schema or OpenAPI document in, the source of a Python module out               |
| `pypi/schema-truth`                               | the package: the addon (PyO3, stable ABI), `schema_to_pydantic`, the `schema-truth-pydantic` command |
| `fixtures/pydantic/<case>/{input.json,output.py}` | golden files; `output.py` is generated and committed                                                 |

## The way through the crate

| Module                              | Role                                                                                               |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| `document.rs`                       | the document as definitions by pointer, every `$ref`, `$anchor` and `$id` resolved to one          |
| `json.rs`                           | a JSON value whose copies share what is in it                                                      |
| `schema.rs`, `merge.rs`, `value.rs` | what keywords say, two schemas of an `allOf` as one, whether a value is one of a schema            |
| `pattern.rs`, `name.rs`             | an ECMAScript pattern for the regex engine of Pydantic or of Python, a name Python can spell       |
| `pydantic.rs`, `pydantic/`          | the generator: `node` gathers a schema, then `model`, `scalar`, `union` and `check` write its type |
| `module.rs`, `python.rs`            | the imports and the order of the declarations, and the printer                                     |

## Rules

- **Nothing panics.** A document that cannot be read is a `DocumentError`, which Python sees as
  a `ValueError`. The lints in `Cargo.toml` hold the code to it: no `unwrap`, no indexing, no
  arithmetic that can overflow.
- **Strict types are on the field**, `StrictInt` and not `ConfigDict(strict=True)`. FastAPI
  hands a model Python objects, and a strict model refuses the text of a UUID or of a date.
- **What can be left out is `MISSING`**, not `None`: `null` is a value, and the schema says
  whether it is allowed.
- **A check is Pydantic's own wherever it has one**: a `Field` argument first, then a type, then
  a `Predicate`. The generator writes no message.
- **Where Pydantic reads a value differently than JSON Schema, Pydantic decides**, and the
  README of the package says so. A difference that is not in that list is a bug.
- **The printer writes what `ruff format` would.** There is no formatter behind it:
  `pnpm lint:py` holds every fixture to ruff, and to `mypy --strict`.
- **A case is the same under every target.** `fixtures/pydantic` leaves out what has no meaning
  in Python: the `x-*-message` extensions, a schema split over files, `readonly`, the parameter
  and `bigint` cases, and the names of a JavaScript prototype.

## The loop for a change

```bash
cargo test                                                  # the crate, and the fixtures byte for byte
uv run --directory pypi/schema-truth tests/regenerate.py    # builds the addon, writes every output.py again
uv run --directory pypi/schema-truth pytest                 # what the generated modules take and refuse
pnpm lint:py                                                # ruff and mypy, over the package and the fixtures
cargo fmt --all && cargo clippy --all-targets               # what Bazel fails on as well
bazel test //shared/... //pypi/...                          # all but lint:py, as CI runs it
```

Then read the `fixtures/pydantic/*/output.py` diff, as for any other target.

Dependencies change through `cargo` and `uv`. Bazel reads `Cargo.lock` and
`pypi/schema-truth/uv.lock`, so there is no second list to keep in sync. A new version of Rust
goes into `rust-toolchain.toml` and `MODULE.bazel`.

## Releasing

PyPI has the package as `schema-truth`, the name npm has the TypeScript one under. The two have
their own versions: this one is `[workspace.package] version` in `Cargo.toml`, and no changeset
moves it. To release, bump it in a pull request of its own:

```bash
cargo update --workspace   # after the edit: takes the version over into Cargo.lock
```

Merging that pull request is the release: `release.yml` builds and publishes the version when PyPI
does not have it ([github-actions.md](./github-actions.md)). A version is never published twice, so
a bad release is fixed by the next one. While the package is `0.x`, a breaking change is a minor, as
for the npm packages.
