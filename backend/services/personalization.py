from backend.domain.personalization import (
    COLLECTIONS,
    validate_personalization,
)
from backend.repositories import personalization as repository


class NotInitializedError(RuntimeError):
    """Raised when an operation requires the initial shared schedule."""


def get_personalization():
    return repository.get_personalization()


def initialize(value):
    return repository.initialize_personalization(validate_personalization(value))


def replace(value):
    return repository.replace_personalization(validate_personalization(value))


def replace_collection(collection, items):
    if collection not in COLLECTIONS:
        raise LookupError("Colección no encontrada.")
    value = {name: items if name == collection else [] for name in COLLECTIONS}
    validated = validate_personalization(value)
    try:
        return repository.replace_collection(collection, validated[collection])
    except RuntimeError as error:
        raise NotInitializedError(str(error)) from error
