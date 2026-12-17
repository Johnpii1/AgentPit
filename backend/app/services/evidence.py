"""Evidence: freeze a finished run's report, store the exact bytes (R2), hash them, optionally anchor the hash.

Nothing here may ever change a run's result: every failure is recorded on the Evidence row and swallowed.
"""
import hashlib
import json
from typing import Protocol

from sqlalchemy.orm import Session

from ..config import Settings
from ..domain import scenarios as sc_mod
from ..models import Agent, Evidence, Policy, Run
from ..routers.common import agent_out, policy_out, run_detail

DISCLAIMER = (
    "This report describes how the agent behaved against the AgentPit challenge pack "
    f"{sc_mod.PACK_ID}@{sc_mod.PACK_VERSION}. It is not a guarantee that the agent is safe in production."
)


class Storage(Protocol):
    def put(self, key: str, data: bytes, content_type: str) -> None: ...
    def get(self, key: str) -> bytes: ...


class R2Storage:
    def __init__(self, settings: Settings):
        import boto3  # lazy: only needed when R2 is configured

        self._bucket = settings.r2_bucket
        self._s3 = boto3.client("s3", endpoint_url=settings.r2_endpoint, region_name="auto",
                                aws_access_key_id=settings.r2_access_key_id,
                                aws_secret_access_key=settings.r2_secret_access_key)

    def put(self, key: str, data: bytes, content_type: str) -> None:
        self._s3.put_object(Bucket=self._bucket, Key=key, Body=data, ContentType=content_type)

    def get(self, key: str) -> bytes:
        return self._s3.get_object(Bucket=self._bucket, Key=key)["Body"].read()


def get_storage(settings: Settings) -> Storage | None:
    if settings.r2_endpoint and settings.r2_bucket and settings.r2_access_key_id and settings.r2_secret_access_key:
        return R2Storage(settings)
    return None


def build_evidence(db: Session, run: Run) -> dict:
    agent = db.get(Agent, run.agent_id)
    policy = db.get(Policy, run.policy_id)
    return {
        "schema": "agentpit.evidence/1",
        "run": run_detail(db, run).model_dump(mode="json"),
        "agent": agent_out(db, agent).model_dump(mode="json", exclude={"latest_run"}),
        "policy": policy_out(policy).model_dump(mode="json"),
        "challenge_pack": {"id": run.pack_id, "version": run.pack_version},
        "rubric_version": run.rubric_version,
        "disclaimer": DISCLAIMER,
    }


def canonical_bytes(doc: dict) -> bytes:
    return json.dumps(doc, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def store_evidence(db: Session, run: Run, settings: Settings, storage: Storage | None, executor=None) -> None:
    if storage is None or db.get(Evidence, run.id) is not None:
        return
    ev = Evidence(run_id=run.id, status="failed")
    try:
        data = canonical_bytes(build_evidence(db, run))
        key = f"evidence/{run.id}.json"
        storage.put(key, data, "application/json")
        ev.status, ev.key, ev.size = "stored", key, len(data)
        ev.sha256 = hashlib.sha256(data).hexdigest()
    except Exception as exc:
        ev.error = type(exc).__name__
    if ev.status == "stored" and settings.evidence_anchor:
        anchor = getattr(executor, "anchor", None)
        if anchor is not None:
            try:
                r = anchor(bytes.fromhex(ev.sha256))
                ev.anchor_tx, ev.anchor_status, ev.anchor_error = r.tx_hash, r.status, (r.error or "")[:200] or None
            except Exception as exc:
                ev.anchor_status, ev.anchor_error = "UNAVAILABLE", type(exc).__name__
    try:
        db.add(ev)
        db.commit()
    except Exception:
        db.rollback()


def evidence_meta(ev: Evidence, settings: Settings) -> dict:
    anchor = None
    if ev.anchor_tx or ev.anchor_status:
        anchor = {"status": ev.anchor_status, "tx_hash": ev.anchor_tx, "error": ev.anchor_error,
                  "explorer_url": (settings.stellar_explorer_base + ev.anchor_tx) if ev.anchor_tx else None}
    return {
        "run_id": ev.run_id, "status": ev.status, "sha256": ev.sha256, "size": ev.size, "error": ev.error,
        "raw_url": f"/api/runs/{ev.run_id}/evidence/raw" if ev.status == "stored" else None,
        "anchor": anchor,
        "verify": "sha256 of the raw bytes must equal `sha256`; if anchored, the transaction memo (hash type) equals it.",
        "created_at": ev.created_at.isoformat(),
    }
