import json
import pathlib

from fastapi import APIRouter

from ..config import get_settings
from ..domain.defense import CONTROLS, LIMITS, MATRIX

router = APIRouter(prefix="/api", tags=["defense in depth"])

DRILL_FILE = pathlib.Path(__file__).resolve().parents[3] / "docs" / "onchain_drill.json"


def _drill() -> dict | None:
    try:
        return json.loads(DRILL_FILE.read_text())
    except (OSError, ValueError):
        return None


@router.get("/defense-in-depth")
def defense_in_depth():
    """Off-chain policy vs the optional on-chain backstop, plus the recorded drill (if one was run)."""
    return {
        "cosigner_configured": bool(get_settings().stellar_policy_signer_secret),
        "matrix": MATRIX,
        "controls": CONTROLS,
        "limits": LIMITS,
        "drill": _drill(),
    }
