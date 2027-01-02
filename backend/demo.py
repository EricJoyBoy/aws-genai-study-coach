"""Launch a separate local profile using only bundled material and an example note."""
from pathlib import Path
from tempfile import TemporaryDirectory

import uvicorn

from .main import create_app


SAMPLE = """# Parts catalog

A support team searches manuals by product code and by descriptions of a fault.

## Finding product codes

Our search test combines exact product codes with natural language descriptions.
For PRD-9821-X, compare a literal match with a semantic match.
Check whether the right manual is among the candidates before changing generation.

## Measuring success

Count how often the correct manual appears in the first five results.
Report the result for product codes separately from the result for descriptions.
"""


def demo_app(folder: Path):
    notes = folder / "sample"
    notes.mkdir()
    (notes / "Parts catalog.md").write_text(SAMPLE, encoding="utf-8")
    return create_app(data_dir=folder / "progress", vault_path=notes, demo=True)


if __name__ == "__main__":
    with TemporaryDirectory(prefix="study-coach-demo-") as name:
        print("Study Coach demo at http://127.0.0.1:8766 — press Ctrl+C to discard the demo profile.")
        uvicorn.run(demo_app(Path(name)), host="127.0.0.1", port=8766, access_log=False)
