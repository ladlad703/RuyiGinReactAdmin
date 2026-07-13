"""Minimal SiliconFlow API key probe — prints only status, never the key."""
import json
import os
import sys
import urllib.error
import urllib.request

KEY = os.environ.get("TEST_API_KEY", "").strip()
BASE = os.environ.get("TEST_BASE_URL", "https://api.siliconflow.cn/v1").rstrip("/")
MODEL = os.environ.get("TEST_MODEL", "Qwen/Qwen3-32B")

if not KEY.startswith("sk-"):
    print("FAIL: key missing or invalid prefix")
    sys.exit(2)

payload = json.dumps(
    {
        "model": MODEL,
        "messages": [{"role": "user", "content": "Reply with exactly: ok"}],
        "max_tokens": 16,
    }
).encode("utf-8")

req = urllib.request.Request(
    f"{BASE}/chat/completions",
    data=payload,
    headers={
        "Authorization": f"Bearer {KEY}",
        "Content-Type": "application/json",
    },
    method="POST",
)

try:
    with urllib.request.urlopen(req, timeout=60) as resp:
        body = json.loads(resp.read().decode("utf-8"))
        content = body.get("choices", [{}])[0].get("message", {}).get("content", "")
        print(f"OK status={resp.status} model={MODEL}")
        print(f"reply={content[:120]!r}")
        sys.exit(0)
except urllib.error.HTTPError as e:
    err = e.read().decode("utf-8", errors="replace")[:300]
    print(f"FAIL http={e.code} body={err}")
    sys.exit(1)
except Exception as e:
    print(f"FAIL error={type(e).__name__}: {e}")
    sys.exit(1)
