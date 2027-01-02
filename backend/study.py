"""Server-side grading, versioned session snapshots and spaced repetition."""

from collections import defaultdict
from datetime import date, datetime
import json
from random import SystemRandom
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import HTTPException
from fsrs import Card, Rating, Scheduler
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator

Text = Annotated[str, Field(min_length=1)]
Key = Annotated[str, Field(min_length=1, max_length=128)]
MAX_PRACTICE_ITEMS = 200
Answers = Annotated[list[Key], Field(min_length=1)]
Grade = Literal[1, 2, 3, 4]
scheduler = Scheduler(enable_fuzzing=False)
random = SystemRandom()


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Option(Model):
    id: Key
    text: Text
    explanation: Text


class Flashcard(Model):
    front: Text
    back: Text


class Reasoning(Model):
    cue: Text
    requirement: Text
    distractor: Text
    related: Key
    change: Text


class Question(Model):
    id: Key
    task: str = Field(pattern=r"^[1-5]\.\d+$")
    skill: str
    version: int = Field(ge=1)
    status: Literal["verified"]
    verifiedAt: date
    note: Text
    section: Text
    source: str = Field(pattern=r"^https://([\w-]+\.)*aws\.amazon\.com/")
    question: Text
    options: list[Option]
    correct: Answers
    card: Flashcard
    # Optional for pre-expansion snapshots and imported v1/v2 backups.
    reasoning: Reasoning | None = None
    selected: Answers | None = None
    answeredAt: AwareDatetime | None = None

    @model_validator(mode="after")
    def check_options(self):
        choices = {option.id for option in self.options}
        if len(choices) != len(self.options) or not set(self.correct) < choices:
            raise ValueError("Invalid options or answer key.")
        for answers in (self.correct, self.selected or []):
            if len(set(answers)) != len(answers) or not set(answers) <= choices:
                raise ValueError("Invalid selection.")
        if not self.skill.startswith(self.task + "."):
            raise ValueError("The skill and objective do not match.")
        return self

    def public(self, bank=None):
        # Older snapshots store Italian feedback. Use the English explanations
        # only for the same revision and choices, without rewriting the snapshot.
        feedback = reasoning = None
        if self.selected:
            current = bank.get(self.id) if bank else None
            options = self.options
            reasoning = self.reasoning
            if (current and current.version == self.version and current.question == self.question
                    and set(current.correct) == set(self.correct)
                    and {(o.id, o.text) for o in current.options} == {(o.id, o.text) for o in self.options}):
                options = current.options
                reasoning = current.reasoning or reasoning
            feedback = {o.id: o.explanation for o in options}
        return {
            **self.model_dump(include={"id", "task", "skill", "question", "version", "note",
                                       "section", "source", "selected", "answeredAt"}),
            "count": len(self.correct),
            "options": [{"id": o.id, "text": o.text} for o in self.options],
            "isCorrect": set(self.selected) == set(self.correct) if self.selected else None,
            "correct": self.correct if self.selected else None,
            "explanations": feedback,
            "reasoning": reasoning,
        }


class Session(Model):
    id: Key
    label: Text
    createdAt: AwareDatetime
    items: list[Question] = Field(min_length=1)

    @model_validator(mode="after")
    def check_ids(self):
        if len(set(q.id for q in self.items)) != len(self.items):
            raise ValueError("Duplicate questions in the same session.")
        return self

    def public(self, bank=None):
        return {"id": self.id, "label": self.label, "createdAt": self.createdAt,
                "items": [q.public(bank) for q in self.items]}


def sessions(db):
    return [Session.model_validate_json(row["snapshot"])
            for row in db.execute("SELECT snapshot FROM sessions ORDER BY rowid DESC")]


class NewSession(Model):
    ids: list[Key] = Field(min_length=1, max_length=MAX_PRACTICE_ITEMS)
    label: Text = Field(max_length=180)


class Answer(Model):
    id: Key
    selected: Answers


def start(db, bank, request, now):
    if len(set(request.ids)) != len(request.ids):
        raise HTTPException(422, "Duplicate questions.")
    items = []
    for key in request.ids:
        if key not in bank:
            raise HTTPException(404, "Question unavailable. Refresh the session.")
        q = bank[key].model_copy(deep=True)
        random.shuffle(q.options)
        items.append(q)
    session = Session(id=uuid4().hex, label=request.label, createdAt=now, items=items)
    db.execute("INSERT INTO sessions VALUES(?,?)", (session.id, session.model_dump_json()))
    return session.public()


def submit(db, session_id, answer, now, bank=None):
    result = db.execute("SELECT snapshot FROM sessions WHERE id=?", (session_id,)).fetchone()
    if not result:
        raise HTTPException(404, "Session not found.")
    session = Session.model_validate_json(result["snapshot"])
    item = next((q for q in session.items if q.id == answer.id), None)
    if not item:
        raise HTTPException(404, "Question not found.")
    selected = set(answer.selected)
    if (len(selected) != len(answer.selected) or len(selected) > len(item.correct)
            or not selected <= {o.id for o in item.options}):
        raise HTTPException(422, "Invalid selection.")
    if item.selected:
        if set(item.selected) != selected:
            raise HTTPException(409, "You’ve already answered this question.")
    else:
        item.selected = answer.selected
        item.answeredAt = now
        db.execute("UPDATE sessions SET snapshot=? WHERE id=?",
                   (session.model_dump_json(), session_id))
    return session.public(bank)


def register_sources(db, questions):
    # Remember which local source was present when this revision was first indexed.
    # An edited source requires explicit verification and a new question version.
    for q in questions.values():
        db.execute("""
            INSERT OR IGNORE INTO revisions
            SELECT ?, ?, min(digest) FROM notes WHERE active AND title=? HAVING count(*)=1
        """, (q.id, q.version, q.note))


def available(db, questions):
    revisions = {(row["question_id"], row["version"]): row["digest"]
                 for row in db.execute("SELECT * FROM revisions")}
    sources = defaultdict(list)
    for row in db.execute("SELECT title,digest FROM notes WHERE active"):
        sources[row["title"]].append(row["digest"])
    bank, suspended = {}, {}
    for key, q in questions.items():
        known = revisions.get((key, q.version))
        actual = sources[q.note]
        if len(actual) > 1:
            suspended[key] = "Ambiguous note title"
        elif known and actual != [known]:
            suspended[key] = "Note changed or removed"
        else:
            bank[key] = q
    return bank, suspended


class RatingInput(Model):
    rating: Grade


class Review(RatingInput):
    id: Key
    at: AwareDatetime


def review(db, entry: Review):
    previous = db.execute("""SELECT card FROM reviews WHERE question_id=?
                             ORDER BY rowid DESC LIMIT 1""", (entry.id,)).fetchone()
    before = Card.from_dict(json.loads(previous["card"])) if previous else Card(due=entry.at)
    when = entry.at
    if before.last_review and when < before.last_review:
        raise HTTPException(422, "Check your clock. The last review is dated in the future.")
    after, _ = scheduler.review_card(before, Rating(entry.rating), review_datetime=when)
    db.execute("INSERT INTO reviews VALUES(?,?,?,?)",
               (entry.id, entry.rating, when.isoformat(), json.dumps(after.to_dict())))
    return {"ok": True, "dueAt": after.due}


def summaries(db, bank, now: datetime):
    summary = {}
    for row in db.execute("""
            SELECT question_id, count(*) AS reviews, max(rowid), card
            FROM reviews GROUP BY question_id"""):
        card = Card.from_dict(json.loads(row["card"]))
        summary[row["question_id"]] = (row["reviews"], card.due)
    out = []
    for q in bank.values():
        count, due = summary.get(q.id, (0, None))
        out.append({
            **q.model_dump(include={"id", "task", "skill", "note", "section", "card",
                                    "source", "version", "verifiedAt"}),
            "due": due is None or due <= now, "dueAt": due, "reviews": count,
        })
    return out
