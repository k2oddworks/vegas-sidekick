"""Configure only the Hub Worker cron schedule, preserving unrelated settings."""
import json
import os
import urllib.request
import urllib.error

token = os.environ["CF_TOKEN"]
account = os.environ.get("CF_ACCOUNT")
def request(path, method="GET", payload=None):
    headers = {"Authorization": "Bearer " + token, "Accept": "application/json"}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode()
    req = urllib.request.Request("https://api.cloudflare.com/client/v4" + path, headers=headers, data=data, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            body = json.load(response)
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"Cloudflare scheduler request failed: HTTP {exc.code}") from None
    if not body.get("success"):
        raise SystemExit("Cloudflare scheduler request failed.")
    return body["result"]
if not account:
    accounts = request("/accounts?per_page=50")
    if len(accounts) != 1:
        raise SystemExit("Explicit CLOUDFLARE_ACCOUNT_ID required.")
    account = accounts[0]["id"]
base = f"/accounts/{account}/workers/scripts/vegas-sidekick-hub-api"
settings = request(base + "/settings")
bindings = {b["name"]: b for b in settings.get("bindings", [])}
db = bindings.get("DB", {})
if db.get("type") != "d1" or (db.get("id") or db.get("database_id")) != "33e165d0-5e71-42c2-85c1-8b424727627f":
    raise SystemExit("Hub D1 binding mismatch.")
for name in ("ACCESS_AUD", "ACCESS_TEAM_DOMAIN"):
    if bindings.get(name, {}).get("type") not in ("plain_text", "secret_text"):
        raise SystemExit("Hub authentication binding missing.")
deployments = request(base + "/deployments")
active = deployments.get("deployments", []) if isinstance(deployments, dict) else deployments
if not active or not active[0].get("versions"):
    raise SystemExit("Could not verify active Hub version.")
# First activation must use the exact version whose scheduled handler passed CI.
expected = "bbde04cb-32b2-4efb-8253-adfee7bbcb1c"
versions = active[0]["versions"]
def schedules():
    value = request(base + "/schedules")
    return value.get("schedules", []) if isinstance(value, dict) else value
existing = schedules()
desired = "0 * * * *"
if any(item.get("cron") != desired for item in existing):
    raise SystemExit("Unexpected existing cron schedules; review before modifying.")
if not existing:
    if len(versions) != 1 or versions[0].get("version_id") != expected or versions[0].get("percentage") != 100:
        raise SystemExit("Active version differs from tested scheduler version; review before enabling.")
    request(base + "/schedules", "PUT", [{"cron": desired}])
verified = schedules()
if len(verified) != 1 or verified[0].get("cron") != desired:
    raise SystemExit("Hourly trigger verification failed.")
print("Verified hourly Hub Worker cron: 0 * * * *")
print("Trigger configuration verified; unattended execution must be confirmed separately.")
