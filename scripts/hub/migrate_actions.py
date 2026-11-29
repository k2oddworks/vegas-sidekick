"""Apply only the additive Action Center migration to the verified Hub D1 database."""
import json, os, urllib.request, urllib.error
from pathlib import Path
token=os.environ["CF_TOKEN"]
account=os.environ.get("CF_ACCOUNT")
def request(path,payload=None):
    req=urllib.request.Request("https://api.cloudflare.com/client/v4"+path,data=None if payload is None else json.dumps(payload).encode(),headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(req,timeout=60) as r: body=json.load(r)
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"Cloudflare migration request failed: HTTP {exc.code}") from None
    if not body.get("success"): raise SystemExit("Cloudflare migration request failed.")
    return body["result"]
if not account:
    accounts=request("/accounts?per_page=50")
    if len(accounts)!=1: raise SystemExit("Explicit Cloudflare account required.")
    account=accounts[0]["id"]
dbid="33e165d0-5e71-42c2-85c1-8b424727627f"
base=f"/accounts/{account}/d1/database/{dbid}"
if request(base).get("name")!="vegas-sidekick-hub": raise SystemExit("Unexpected database name.")
def query(sql):
    result=request(base+"/query",{"sql":sql})
    if not isinstance(result,list) or not all(x.get("success") for x in result): raise SystemExit("D1 query failed.")
    return result
rows=query("SELECT name FROM sqlite_master WHERE type='table'")[0]["results"]
if not {"tasks","projects","activity","recurrence_rules"}.issubset({r["name"] for r in rows}): raise SystemExit("Hub baseline schema missing.")
query(Path(__file__).with_name("0002_actions.sql").read_text())
objects=query("SELECT name FROM sqlite_master WHERE name IN ('action_items','action_queue','action_no_delete')")[0]["results"]
if {r["name"] for r in objects}!={"action_items","action_queue","action_no_delete"}: raise SystemExit("Migration verification failed.")
print("Verified Action Center table, index and retention trigger.")
