"""Local reading cards. External links are metadata, never fetched or treated as evidence."""

from collections import defaultdict
from datetime import date
import re
from typing import Annotated, Literal
from urllib.parse import urlsplit

from pydantic import Field, ValidationError, model_validator

from . import links
from .study import Key, Model


HOSTS = {"docs.aws.amazon.com", "aws.amazon.com", "www.certup.it", "builder.aws.com", "github.com", "tatwan.github.io",
         "skillbuilder.aws", "portal.tutorialsdojo.com"}
Text = Annotated[str, Field(pattern=r"\S")]


def external_url(url):
    parts = urlsplit(url)
    if (parts.scheme != "https" or parts.netloc.lower() not in HOSTS
            or re.search(r"[\s\\\x00-\x1f\x7f]", url)):
        raise ValueError("Expected HTTPS on an approved guide host")
    return parts._replace(netloc=parts.netloc.lower(), path=parts.path.rstrip("/"))


class Resource(Model):
    id: str = Field(pattern=r"^[a-z0-9][a-z0-9-]{0,127}$")
    kind: Literal["lesson", "example", "chapter", "practice"]
    title: Text
    provider: Text
    url: Text
    italianReading: Text | None = None
    language: Literal["it", "en"]
    access: Literal["free", "freemium", "paid"]
    account: bool
    cloudCost: bool
    reuse: Text
    revision: str | None = Field(default=None, pattern=r"^[0-9a-f]{40}$")
    licenseUrl: Text | None = None
    summary: Text
    example: Text | None = None
    decision: Text
    limitation: Text
    status: Literal["draft", "reviewed", "stale", "unavailable"]
    checkedAt: date | None

    @model_validator(mode="after")
    def check_details(self):
        if self.status != "draft" and not self.checkedAt:
            raise ValueError("Published guides need a review date")
        target = external_url(self.url)
        if self.italianReading:
            reading = external_url(self.italianReading)
            if reading.netloc != "www.certup.it" or not reading.path.startswith("/learn/"):
                raise ValueError("Expected a CertUp lesson")
        if target.netloc == "github.com":
            path = target.path.split("/")
            if (not self.revision or len(path) < 6 or path[3:5] != ["blob", self.revision]
                    or any(p in {"", ".", ".."} for p in path[1:])):
                raise ValueError("GitHub guides must pin a file to its commit")
        if self.licenseUrl:
            license_url = external_url(self.licenseUrl)
            if (target.netloc != "github.com" or license_url.netloc != target.netloc
                    or license_url.path.split("/")[:3] != target.path.split("/")[:3]):
                raise ValueError("License must belong to the same GitHub repository")
        return self


class Binding(Model):
    resourceId: Key
    questionId: Key
    version: int = Field(ge=1)
    phase: int = Field(default=1, ge=1)
    practiceSet: int = Field(default=1, ge=1)
    title: Text | None = None
    summary: Text | None = None
    limitation: Text | None = None
    decision: Text | None = None
    example: Text | None = None


class Catalog(Model):
    schemaVersion: int = Field(ge=1, le=1)
    resources: list[Resource]
    bindings: list[Binding]

    def validate_links(self, questions, skills):
        resources, urls, pairs = {}, set(), set()
        for resource in self.resources:
            url = external_url(resource.url)
            if resource.id in resources or url in urls:
                raise ValueError(f"{resource.id}: duplicate guide ID or URL")
            resources[resource.id] = resource
            urls.add(url)
        phases = {}
        for b in self.bindings:
            pair = (b.resourceId, b.questionId)
            if pair in pairs:
                raise ValueError(f"{b.resourceId}: duplicate binding for {b.questionId}")
            pairs.add(pair)
            r = resources.get(b.resourceId)
            if not r or r.kind == "practice":
                raise ValueError(f"{b.resourceId}: expected a learning resource")
            q = questions.get(b.questionId)
            if not q or q.version != b.version:
                raise ValueError(f"{r.id}: missing question {b.questionId} v{b.version}")
            if (q.task, q.skill) not in skills:
                raise ValueError(f"{r.id}: unknown skill {q.skill} for {q.id}")
            group = (b.phase, b.practiceSet)
            if phases.setdefault(q.id, group) != group:
                raise ValueError(f"{q.id}: inconsistent guide phases or practice sets")
        bound = {b.resourceId for b in self.bindings}
        for r in self.resources:
            if r.status != "draft" and r.kind != "practice" and r.id not in bound:
                raise ValueError(f"{r.id}: missing question binding")


def load(content, skills, questions, previous=None):
    """Validate a whole edition before replacing the previous one."""
    try:
        catalog = Catalog.model_validate_json((content / "guides.json").read_bytes(), strict=True)
        catalog.validate_links(questions, skills)
        return catalog, None
    except FileNotFoundError:
        if previous is None:
            return None, None
        error = "Missing file. Showing the last valid edition"
    except ValidationError as exc:
        # Do not echo file contents or local paths through the API.
        problem = exc.errors(include_input=False)[0]
        where = ".".join(map(str, problem["loc"]))
        error = f"{where}: {problem['msg']}" if where else problem["msg"]
    except OSError:
        error = "Could not read the file"
    except ValueError as exc:
        error = str(exc)
    return previous, f"guides.json: {error}"


def resolve(catalog, questions, skills, index):
    """Re-resolve the last valid edition against current questions and notes on every refresh."""
    if not catalog:
        return []
    bindings, stale = defaultdict(list), set()
    for b in catalog.bindings:
        q = questions.get(b.questionId)
        if not q or q.version != b.version or (q.task, q.skill) not in skills:
            stale.add(b.resourceId)
            continue
        note_id = None
        ids = index.titles.get(links.norm(q.note), [])
        if len(ids) == 1:
            matches = links.matching_headings(index.headings[ids[0]], links.norm(q.section))
            if len(matches) == 1:
                note_id = ids[0]
        bindings[b.resourceId].append({
            **b.model_dump(exclude={"resourceId"}, exclude_none=True),
            "task": q.task, "skill": q.skill,
            "note": q.note, "section": q.section, "noteId": note_id,
        })
    guides = []
    for r in catalog.resources:
        if r.status == "draft":
            continue
        card = r.model_dump(exclude_none=True)
        if r.id in stale and r.status != "unavailable":
            card["status"] = "stale"
        card["bindings"] = bindings[r.id]
        guides.append(card)
    return guides


def visible(cards, bank):
    # Restoring a backup can change availability even when the catalog stays the same.
    return [{**card, "bindings": [{**b, "available": b["questionId"] in bank}
                                  for b in card["bindings"]]} for card in cards]
