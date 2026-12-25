"""The generated models as the body and the response of a FastAPI route."""

from __future__ import annotations

from typing import Any

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from generated import load


def echo(model: object) -> TestClient:
    """Serve one route that takes a model and hands it back."""

    def endpoint(body: Any) -> Any:  # noqa: ANN401 - the annotations are the model's, below
        return body

    endpoint.__annotations__ = {"body": model, "return": model}
    app = FastAPI()
    app.post("/")(endpoint)
    return TestClient(app)


@pytest.mark.parametrize(
    ("case", "name", "value"),
    [
        ("simple", "Model", {"name": "a"}),
        ("discriminated-union", "Animal", {"kind": "cat", "meow": True}),
        ("field-names", "FieldNames", {"class": "a", "first-name": "b"}),
        (
            "formats",
            "Formats",
            {
                "date": "2026-01-02",
                "date_time": "2026-01-02T03:04:05Z",
                "uuid": "0d5e9a9c-6a3e-4b7e-9e5a-1f2b3c4d5e6f",
                "since": "2025-12-31",
            },
        ),
    ],
)
def test_a_route_reads_a_body_and_writes_it_back(case: str, name: str, value: object) -> None:
    response = echo(getattr(load(case), name)).post("/", json=value)
    assert (response.status_code, response.json()) == (200, value)


@pytest.mark.parametrize(
    ("value", "error"),
    [
        ({}, {"type": "missing", "loc": ["body", "name"]}),
        ({"name": 1}, {"type": "string_type", "loc": ["body", "name"]}),
        ({"name": "a", "age": None}, {"type": "float_type", "loc": ["body", "age"]}),
        ({"name": "a", "age": "1"}, {"type": "float_type", "loc": ["body", "age"]}),
    ],
)
def test_a_route_refuses_a_body(value: object, error: dict[str, object]) -> None:
    response = echo(load("simple").Model).post("/", json=value)
    assert response.status_code == 422
    assert [{key: found[key] for key in error} for found in response.json()["detail"]] == [error]


def test_a_route_is_documented() -> None:
    document = echo(load("simple").Model).get("/openapi.json").json()
    assert document["components"]["schemas"]["Model"] == {
        "title": "Model",
        "type": "object",
        "required": ["name"],
        "properties": {
            "name": {"title": "Name", "type": "string"},
            "age": {"title": "Age", "type": "number"},
        },
    }
