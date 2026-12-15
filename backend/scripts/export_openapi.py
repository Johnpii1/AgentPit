"""Regenerate docs/openapi.json from the code. Run from backend/:  python scripts/export_openapi.py"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from app.main import create_app  # noqa: E402

out = pathlib.Path(__file__).resolve().parents[2] / "docs" / "openapi.json"
out.write_text(json.dumps(create_app().openapi(), indent=2) + "\n")
print("wrote", out)
