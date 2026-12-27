"""What the generated types take and refuse, with the errors Pydantic has for it."""

from __future__ import annotations

import json
from typing import TYPE_CHECKING

import pytest
from pydantic import MISSING

from generated import CASES, adapter, load, refusal

if TYPE_CHECKING:
    from collections.abc import Sequence

UUID = "0d5e9a9c-6a3e-4b7e-9e5a-1f2b3c4d5e6f"


@pytest.mark.parametrize("case", CASES)
def test_a_module_loads(case: str) -> None:
    load(case)


@pytest.mark.parametrize(
    ("case", "name", "value"),
    [
        ("$defs", "User", {"name": "a", "address": {"street": "s", "city": "c"}}),
        ("$defs", "User", {"name": "a"}),
        ("additional-properties", "Config", {"a": "b"}),
        ("allof", "Combined", {"name": "a", "age": 1.5}),
        ("allof-inheritance", "Zoo", {"loose": {"name": "a", "age": 1, "tags": ["b"]}}),
        ("anyof", "StringOrNumber", 1.5),
        ("anyof", "StringOrNumber", "a"),
        ("class-names", "Any_", {"item": {"sku": "a"}, "other": {"id": 1}, "none": None}),
        ("conditional-beside", "Conditional", {"all": {"a": "x", "b": 1}}),
        ("conditional-beside", "Conditional", {"all": {"c": 1}, "bare": 1}),
        ("conditional-scalar", "Conditionals", {"code": "x", "level": 15}),
        ("conditional-untyped", "Limits", {"amount": "12", "size": "xl", "note": "ab"}),
        ("conditional-untyped", "Limits", {"amount": 0, "size": 1, "note": None}),
        ("conditional-untyped", "Limits", {"contact": {"phone": "110"}}),
        ("contains-min-max", "IntList", [1, 2, "a"]),
        ("content-encoding-base64", "ImageBag", {"image": "aGVsbG8="}),
        ("dependent-schemas", "DependentRequired", {"kind": "a", "feature": "b"}),
        ("dependent-schemas", "DependentRequired", {"feature": "b"}),
        ("discriminated-union", "Animal", {"kind": "cat", "meow": True}),
        ("discriminator-mapping", "Shape", {"kind": "round", "radius": 1.5}),
        ("false-schema", "Order", {"name": "a"}),
        ("field-names", "FieldNames", {"class": "a", "first-name": "b", "first_name": "c"}),
        ("field-names", "FieldNames", {"class": "a", "first-name": "b", "1st": "d", "": "e"}),
        ("fixed-length", "Model", {"pair": ["a", "b"], "range": [1.5]}),
        ("formats", "Formats", {"uuid": UUID, "since": "2025-12-31", "byte": "aGVsbG8="}),
        ("formats", "Formats", {"date_time": "2026-01-02T03:04:05Z", "since": "2026-01-01"}),
        ("formats", "Formats", {"uri": "https://example.com/a", "since": "2026-01-01"}),
        ("formats", "Formats", {"ipv4": "127.0.0.1", "ipv6": "::1", "since": "2026-01-01"}),
        ("if-then-else", "Address", {"country": "JP", "postalCode": "123-4567"}),
        ("if-then-else", "Address", {"country": "US", "postalCode": "1"}),
        ("items-list", "Lists", {"pair": ["a", 1, True], "filled": ["b"]}),
        ("mutual-allof", "Pair", {"left": {"a": "x", "b": "y"}}),
        ("not", "NotString", None),
        ("not", "NotString", 1),
        ("not-beside-combinator", "Exclusions", {"code": "admin", "name": "ab", "id": 1}),
        ("not-beside-combinator", "Exclusions", {"code": 1, "pet": {"meow": "m"}, "id": True}),
        ("not-only-ref", "Account", {"name": "abc", "size": 3, "owner": {"nick": None}}),
        ("nullable", "Nullable", {"name": None, "owner": None}),
        ("nullable", "Nullable", {"name": "a", "owner": {"id": 1}, "note": None}),
        ("number-limits", "Limits", {"uint32": 4294967295, "even": 2, "ratio": -1.5}),
        ("object-key-keywords", "KeyChecks", {"counted": {"a": 1, "b": 2}, "dep": {"b": 1}}),
        ("oneof", "Shape", {"kind": "circle", "radius": 1.5}),
        ("pattern-engines", "Patterns", {"action": "PAY", "mime": "text/text"}),
        ("pattern-properties", "PatternBag", {"S:a": "b", "I:b": 1, "other": None}),
        ("polymorphic-base", "Connections", [{"type": "Kafka", "bootstrapServers": "a"}]),
        ("prefix-items-shape", "Tuples", {"pair": ["a", 1], "tree": ["a", ["b", []]]}),
        ("property-names-enum", "Schema", {"both": {"a": 1}, "open": {"ab": None}}),
        ("recursive-alias", "Json", {"a": [1.5, None, {"b": True}, "c"]}),
        ("recursive-constraints", "Tree", {"parent": None, "children": [{"parent": {}}]}),
        ("ref-in-conditional", "Parcel", {"code": None, "size": "child's"}),
        ("ref-in-conditional", "Parcel", {"code": "x", "size": "xs"}),
        ("ref-in-not", "Ticket", {"owner": {"team": "ops"}, "reviewer": None, "title": "closed"}),
        ("ref-in-not", "Ticket", {"labels": ["abc", "a"]}),
        ("ref-siblings", "RefSiblings", {"owner": {"name": "a", "email": "b"}}),
        ("root-name-collision", "OrderSchema", {"order": {"note": "ok"}}),
        ("root-name-collision-cyclic", "Node", {"first": {"value": 1, "next": {"value": 2}}}),
        ("root-ref-in-definition", "Node", {"kind": "branch", "children": [{"kind": "leaf"}]}),
        ("self-reference", "Schema", {"children": [{"children": []}]}),
        ("unevaluated-properties-allof", "Bucket", {"doc_count": 1, "a": {"meta": "b"}}),
        ("unevaluated-union", "Unevaluated", {"beside": {"b": "x", "a": "y"}}),
        ("unique-items-equality", "Batch", {"grid": [[1], [2]], "tags": ["a", "b"]}),
        ("untyped-keywords", "Untyped", {"sized": "a", "positive": None, "mixed": [1]}),
    ],
)
def test_a_value_of_the_schema_is_written_back_as_it_came(
    case: str, name: str, value: object
) -> None:
    subject = adapter(case, name)
    text = json.dumps(value)
    assert subject.dump_python(subject.validate_python(value), mode="json") == value
    assert json.loads(subject.dump_json(subject.validate_json(text))) == value


@pytest.mark.parametrize(
    ("case", "name", "value", "errors"),
    [
        (
            "$defs",
            "User",
            {"address": {"street": "s"}},
            [
                ("missing", "name"),
                ("missing", "address.city"),
            ],
        ),
        ("additional-beside-allof", "Closed", {"box": {"c": 1}}, [("extra_forbidden", "box.c")]),
        ("additional-properties", "Config", {"a": 1}, [("string_type", "a")]),
        ("allof-inheritance", "Zoo", {"pets": [{"name": "a"}]}, [("missing", "pets.0.age")]),
        ("allof-keyword", "Bounded", 4, [("greater_than_equal", "")]),
        ("conditional-beside", "Conditional", {"all": {"a": "x"}}, [("missing", "all.b")]),
        ("conditional-scalar", "Conditionals", {"level": 11}, [("multiple_of", "level")]),
        (
            "conditional-untyped",
            "Limits",
            {"amount": "a"},
            [
                ("string_pattern_mismatch", "amount.constrained-str"),
                ("float_type", "amount.float"),
            ],
        ),
        (
            "conditional-untyped",
            "Limits",
            {"size": 20},
            [
                ("string_type", "size.str"),
                ("less_than_equal", "size.constrained-int"),
            ],
        ),
        ("contains-min-max", "IntList", [1, "a"], [("predicate_failed", "")]),
        ("dependent-schemas", "DependentRequired", {"kind": "a"}, [("missing", "feature")]),
        ("discriminated-union", "Animal", {"kind": "cow"}, [("union_tag_invalid", "")]),
        ("discriminated-union", "Animal", {"kind": "cat"}, [("missing", "cat.meow")]),
        ("false-schema", "Order", {"name": "a", "coupon": 1}, [("predicate_failed", "coupon")]),
        ("field-names", "FieldNames", {"class_": "a", "first-name": "b"}, [("missing", "class")]),
        ("fixed-length", "Model", {"pair": ["a"]}, [("too_short", "pair")]),
        ("formats", "Formats", {"uuid": "x"}, [("uuid_parsing", "uuid")]),
        (
            "formats",
            "Formats",
            {"date_time": "2026-01-02T03:04:05"},
            [
                ("timezone_aware", "date_time"),
            ],
        ),
        ("formats", "Formats", {"listed": "2026-01-02"}, [("literal_error", "listed")]),
        (
            "if-then-else",
            "Address",
            {"country": "JP", "postalCode": "1"},
            [
                ("string_pattern_mismatch", "postalCode"),
            ],
        ),
        ("not", "NotString", "a", [("predicate_failed", "")]),
        ("not-beside-combinator", "Exclusions", {"code": "root"}, [("predicate_failed", "code")]),
        ("not-beside-combinator", "Exclusions", {"id": 0}, [("predicate_failed", "id")]),
        (
            "not-beside-combinator",
            "Exclusions",
            {"pet": {"meow": "m", "moo": 1}},
            [
                ("predicate_failed", "pet"),
            ],
        ),
        (
            "not-beside-keywords",
            "Contacts",
            {"method": {"name": "a", "email": "b", "phone": "c"}},
            [
                ("not_operation_failed", "method"),
            ],
        ),
        ("not-only-ref", "Account", {"name": "ab"}, [("predicate_failed", "name")]),
        (
            "nullable",
            "Nullable",
            {"name": "a", "owner": None, "never": None},
            [
                ("string_type", "never"),
            ],
        ),
        ("number-limits", "Limits", {"int32": 2147483648}, [("less_than_equal", "int32")]),
        ("number-limits", "Limits", {"double": 0}, [("greater_than", "double")]),
        ("object-key-keywords", "KeyChecks", {"dep": {"a": 1}}, [("missing", "dep.b")]),
        ("pattern-properties", "PatternBag", {"I:a": "b"}, [("int_type", "I:a")]),
        ("polymorphic-base", "Connection", {"name": "a"}, [("union_tag_not_found", "")]),
        ("ref-in-conditional", "Parcel", {"code": "a"}, [("string_pattern_mismatch", "code")]),
        ("ref-in-conditional", "Parcel", {"size": "s"}, [("string_pattern_mismatch", "size")]),
        ("ref-in-not", "Ticket", {"owner": {"team": "core"}}, [("predicate_failed", "owner")]),
        ("ref-in-not", "Ticket", {"labels": ["a", "ab"]}, [("predicate_failed", "labels")]),
        (
            "ref-in-not",
            "Ticket",
            {"reviewer": {"team": "docs"}},
            [
                ("predicate_failed", "reviewer"),
            ],
        ),
        ("recursive-constraints", "Tree", {"children": [{}]}, [("too_short", "children.0")]),
        ("root-name-collision", "OrderSchema", {}, [("missing", "order")]),
        (
            "root-name-collision-cyclic",
            "Node",
            {"first": {"value": 1, "list": {"value": 2}}},
            [
                ("missing", "first.list.first"),
            ],
        ),
        (
            "unevaluated-union",
            "Unevaluated",
            {"beside": {"b": "x"}},
            [
                ("missing", "beside.UnevaluatedBeside1.a"),
                ("missing", "beside.UnevaluatedBeside2.c"),
            ],
        ),
        ("unique-items-equality", "Batch", {"tags": ["a", "a"]}, [("predicate_failed", "tags")]),
    ],
)
def test_any_other_value_is_refused_where_it_goes_wrong(
    case: str, name: str, value: object, errors: Sequence[tuple[str, str]]
) -> None:
    subject = adapter(case, name)
    assert refusal(lambda: subject.validate_python(value)) == errors
    assert refusal(lambda: subject.validate_json(json.dumps(value))) == errors


@pytest.mark.parametrize(
    ("name", "value", "error"),
    [
        ("string", 1, "string_type"),
        ("string", None, "string_type"),
        ("integer", "1", "int_type"),
        ("integer", True, "int_type"),
        ("integer", 1.5, "int_type"),
        ("number", "1.5", "float_type"),
        ("number", True, "float_type"),
        ("boolean", 1, "bool_type"),
        ("boolean", "true", "bool_type"),
        ("array", {"a": 1}, "list_type"),
        ("object", ["a"], "dict_type"),
        ("null", 0, "none_required"),
    ],
)
def test_a_value_of_another_type_is_not_converted(name: str, value: object, error: str) -> None:
    types = adapter("types", "Types")
    assert refusal(lambda: types.validate_python({name: value})) == [(error, name)]
    assert refusal(lambda: types.validate_json(json.dumps({name: value}))) == [(error, name)]


def test_a_property_that_is_left_out_is_missing_and_not_none() -> None:
    simple = load("simple").Model
    user = simple.model_validate({"name": "a"})
    assert user.age is MISSING
    assert user.model_dump() == {"name": "a"}
    assert user.model_dump_json() == '{"name":"a"}'
