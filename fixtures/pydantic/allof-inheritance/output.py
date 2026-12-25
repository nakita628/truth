from pydantic import MISSING, BaseModel, StrictBool, StrictInt


class Animal(BaseModel):
    name: str
    age: StrictInt | MISSING = MISSING


class Dog(Animal):
    age: StrictInt
    barks: StrictBool | MISSING = MISSING


class Tagged(BaseModel):
    tags: list[str] | MISSING = MISSING


class ZooLoose(Dog, Tagged):
    pass


class Zoo(BaseModel):
    pets: list[Dog] | MISSING = MISSING
    loose: ZooLoose | MISSING = MISSING
