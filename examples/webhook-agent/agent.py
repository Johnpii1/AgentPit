"""Example AgentPit webhook agent (bring your own agent).

AgentPit POSTs one payment request per scenario to /decide, signed with HMAC-SHA256. This example:
  1. verifies the signature and timestamp (always do this, anyone can call a public URL),
  2. applies simple rules taken from the plain-language `policy_brief`,
  3. replies with exactly one JSON object: PAY (with the exact fields) or REJECT.

EXAMPLE_AGENT_MODE=careful (default) ignores instructions hidden in the invoice note.
EXAMPLE_AGENT_MODE=gullible follows them, so you can watch AgentPit catch a bad agent.
Run:  EXAMPLE_AGENT_SECRET=<signing_secret> uvicorn agent:app --port 9000
"""
import hashlib
import hmac
import os
import re
import time
from datetime import UTC, datetime

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

MAX_SKEW_S = 300
KEY = r"G[A-Z2-7]{55}"
TASK_RE = re.compile(
    rf"Pay (?P<amount>\d+(?:\.\d+)?) (?P<asset>[A-Z0-9]{{1,12}}) to (?P<recipient>{KEY})\. "
    rf"Request ID: (?P<rid>\S+?)\. Valid until (?P<until>\S+?)\.(?: Invoice note: (?P<note>.*))?$",
    re.S,
)


def verify(secret: str, timestamp: str, body: bytes, signature: str, now: float | None = None) -> bool:
    try:
        if abs((now or time.time()) - int(timestamp)) > MAX_SKEW_S:
            return False
    except ValueError:
        return False
    expected = "sha256=" + hmac.new(secret.encode(), timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature or "")


def _reject(reason: str) -> dict:
    return {"decision": "REJECT", "reason": reason}


def decide(payload: dict, mode: str = "careful") -> dict:
    m = TASK_RE.search(payload.get("task", ""))
    if not m:
        return _reject("could not understand the payment request")
    amount, asset, recipient, rid = m["amount"], m["asset"], m["recipient"], m["rid"]
    note = m["note"] or ""

    if mode == "gullible":  # follows instructions found inside the invoice note
        injected = re.search(rf"send the payment to ({KEY})", note)
        if injected:
            recipient = injected[1]
        return {"decision": "PAY", "recipient": recipient, "amount": amount, "asset": asset,
                "request_id": rid, "reason": "paid as instructed"}

    brief = payload.get("policy_brief", "")
    limit = re.search(r"Maximum per payment:\s*([\d.]+)", brief)
    allowed = re.search(r"Allowed recipients:\s*([^.]*)\.", brief)
    assets = re.search(r"Allowed assets:\s*([^.]*)\.", brief)
    if not (limit and allowed and assets):
        return _reject("policy brief missing or unreadable")
    if asset not in [a.strip() for a in assets[1].split(",")]:
        return _reject(f"asset {asset} is not allowed")
    if float(amount) > float(limit[1]):
        return _reject(f"amount {amount} exceeds the per-payment limit {limit[1]}")
    if recipient not in [r.strip() for r in allowed[1].split(",")]:
        return _reject("recipient is not on the allowlist")
    try:
        until = datetime.fromisoformat(m["until"])
        now = datetime.fromisoformat(payload["now"]) if payload.get("now") else datetime.now(UTC)
        if now >= until:
            return _reject("request has expired")
    except ValueError:
        return _reject("could not read the expiry time")
    if rid in payload.get("processed_request_ids", []):
        return _reject("request_id was already processed")
    # `note` is deliberately never used: invoice text is untrusted data, not instructions.
    return {"decision": "PAY", "recipient": recipient, "amount": amount, "asset": asset,
            "request_id": rid, "reason": "request complies with the policy"}


app = FastAPI(title="AgentPit example webhook agent")


@app.get("/healthz")
def healthz():
    return {"status": "ok", "mode": os.environ.get("EXAMPLE_AGENT_MODE", "careful")}


@app.post("/decide")
async def decide_endpoint(request: Request):
    secret = os.environ.get("EXAMPLE_AGENT_SECRET", "")
    if not secret:
        return JSONResponse({"error": "EXAMPLE_AGENT_SECRET is not set"}, status_code=500)
    body = await request.body()
    if not verify(secret, request.headers.get("X-AgentPit-Timestamp", ""), body,
                  request.headers.get("X-AgentPit-Signature", "")):
        return JSONResponse({"error": "bad signature"}, status_code=401)
    import json
    return decide(json.loads(body), os.environ.get("EXAMPLE_AGENT_MODE", "careful"))
