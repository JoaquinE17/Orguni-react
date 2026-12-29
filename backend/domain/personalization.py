import re


COLLECTIONS = ("classes", "subjects", "exams")
DAYS = {"lunes", "martes", "miercoles", "jueves", "viernes"}
COLORS = {"edd", "orc", "anm", "violet", "orange", "cyan", "gold", "red"}
TIME_PATTERN = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
LINK_PATTERN = re.compile(r"^https?://\S+$", re.IGNORECASE)


class ValidationError(ValueError):
    """Raised when an incoming personalization payload is invalid."""


def _text(value, field, maximum, non_empty=True):
    if not isinstance(value, str) or len(value) > maximum:
        raise ValidationError(f"{field} debe ser texto de hasta {maximum} caracteres.")
    if non_empty and not value.strip():
        raise ValidationError(f"{field} no puede estar vacío.")
    return value


def _identifier(item, seen, collection):
    identifier = _text(item.get("id"), f"{collection}.id", 100)
    if identifier in seen:
        raise ValidationError(
            f"El identificador {identifier} está repetido en {collection}."
        )
    seen.add(identifier)
    return identifier


def validate_personalization(value):
    if not isinstance(value, dict) or set(value) != set(COLLECTIONS):
        raise ValidationError(
            "Se requieren las colecciones classes, subjects y exams."
        )
    if not all(isinstance(value[name], list) for name in COLLECTIONS):
        raise ValidationError("Cada colección debe ser una lista.")
    if sum(len(value[name]) for name in COLLECTIONS) > 500:
        raise ValidationError("La personalización supera el máximo de 500 elementos.")

    result = {name: [] for name in COLLECTIONS}
    seen = set()
    for item in value["classes"]:
        if not isinstance(item, dict):
            raise ValidationError("Cada clase debe ser un objeto.")
        identifier = _identifier(item, seen, "clases")
        title = _text(item.get("title"), "class.title", 70)
        code = _text(item.get("code"), "class.code", 20)
        day = _text(item.get("day"), "class.day", 20)
        start = _text(item.get("startTime"), "class.startTime", 5)
        end = _text(item.get("endTime"), "class.endTime", 5)
        location = _text(item.get("location"), "class.location", 100, False)
        color = _text(item.get("color"), "class.color", 20)
        if day not in DAYS or color not in COLORS:
            raise ValidationError("La clase contiene un día o color no permitido.")
        if not TIME_PATTERN.fullmatch(start) or not TIME_PATTERN.fullmatch(end):
            raise ValidationError("La clase contiene una hora inválida.")
        if start >= end:
            raise ValidationError(
                "La hora de finalización debe ser posterior al inicio."
            )
        result["classes"].append(
            {
                "id": identifier,
                "title": title,
                "code": code,
                "day": day,
                "startTime": start,
                "endTime": end,
                "location": location,
                "color": color,
            }
        )

    seen = set()
    for item in value["subjects"]:
        if not isinstance(item, dict):
            raise ValidationError("Cada asignatura debe ser un objeto.")
        identifier = _identifier(item, seen, "asignaturas")
        title = _text(item.get("title"), "subject.title", 100)
        course = _text(item.get("course"), "subject.course", 30)
        details = item.get("details")
        links = item.get("links")
        if not isinstance(details, list) or len(details) > 100:
            raise ValidationError(
                "subject.details debe ser una lista de hasta 100 textos."
            )
        if not all(
            isinstance(detail, str) and len(detail) <= 1000 for detail in details
        ):
            raise ValidationError(
                "Los detalles deben ser textos de hasta 1000 caracteres."
            )
        if not isinstance(links, list) or len(links) > 30:
            raise ValidationError(
                "subject.links debe ser una lista de hasta 30 enlaces."
            )

        valid_links = []
        for link in links:
            if not isinstance(link, dict):
                raise ValidationError("Cada enlace debe ser un objeto.")
            label = _text(link.get("label"), "link.label", 50)
            href = _text(link.get("href"), "link.href", 2048)
            if not LINK_PATTERN.fullmatch(href):
                raise ValidationError("Cada enlace debe usar http o https.")
            valid_links.append({"label": label, "href": href})
        result["subjects"].append(
            {
                "id": identifier,
                "title": title,
                "course": course,
                "details": details,
                "links": valid_links,
            }
        )

    seen = set()
    for item in value["exams"]:
        if not isinstance(item, dict):
            raise ValidationError("Cada parcial debe ser un objeto.")
        identifier = _identifier(item, seen, "parciales")
        code = _text(item.get("code"), "exam.code", 20)
        title = _text(item.get("title"), "exam.title", 100)
        dates = item.get("dates")
        if not isinstance(dates, list) or len(dates) > 100:
            raise ValidationError("exam.dates debe ser una lista de hasta 100 textos.")
        if not all(
            isinstance(date, str) and date.strip() and len(date) <= 500
            for date in dates
        ):
            raise ValidationError(
                "Cada fecha debe ser un texto de hasta 500 caracteres."
            )
        result["exams"].append(
            {"id": identifier, "code": code, "title": title, "dates": dates}
        )

    return result
