#!/usr/bin/env python3
"""Create the TraceLess Help Center in Crisp through the Crisp MCP server.

Usage:
    export CRISP_MCP_URL='https://api.crisp.chat/mcp/?token=...'
    python import-crisp-mcp.py --dry-run
    python import-crisp-mcp.py --apply

The MCP URL contains a secret token. Do not commit it or paste it into Git.
"""
from __future__ import annotations

import argparse
import json
import time
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "crisp-helpdesk.json"
MCP_URL = os.environ.get("CRISP_MCP_URL", "")
LOCALE = os.environ.get("CRISP_HELPDESK_LOCALE", "en")


class McpClient:
    def __init__(self, url: str) -> None:
        if not url:
            raise SystemExit("CRISP_MCP_URL is not set.")
        self.url = url
        self.id = 0
        self._initialize()

    def call(self, method: str, params: dict | None = None, *, expect_response: bool = True):
        self.id += 1
        body = {"jsonrpc": "2.0", "id": self.id, "method": method}
        if params is not None:
            body["params"] = params
        request = urllib.request.Request(
            self.url,
            data=json.dumps(body).encode(),
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Accept": "application/json, text/event-stream",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                raw = response.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as error:
            raise RuntimeError(f"MCP HTTP {error.code}: {error.read().decode('utf-8', 'replace')[:500]}") from error
        except Exception as error:  # noqa: BLE001 - network failures are reported, not swallowed
            raise RuntimeError(f"MCP request failed: {type(error).__name__}: {error}") from error

        if not expect_response:
            return None

        for block in raw.split("\n\n"):
            for line in block.splitlines():
                if not line.startswith("data: "):
                    continue
                try:
                    payload = json.loads(line[6:])
                except json.JSONDecodeError:
                    continue
                if payload.get("id") != self.id:
                    continue
                if "error" in payload:
                    raise RuntimeError(json.dumps(payload["error"])[:800])
                return payload.get("result")
        raise RuntimeError(f"MCP response had no matching result: {raw[:500]}")

    def _initialize(self) -> None:
        self.call(
            "initialize",
            {
                "protocolVersion": "2025-03-26",
                "capabilities": {},
                "clientInfo": {"name": "traceless-helpdesk-import", "version": "1.0"},
            },
        )
        try:
            self.call("notifications/initialized", {}, expect_response=False)
        except Exception:
            # Some stateless MCP servers do not answer this notification.
            pass

    def tool(self, name: str, arguments: dict):
        last_error = None
        for attempt in range(5):
            try:
                result = self.call("tools/call", {"name": name, "arguments": arguments})
                break
            except Exception as error:  # noqa: BLE001 - retry rate limits
                last_error = error
                if "rate_limit" not in str(error).lower():
                    raise
                time.sleep(8 + attempt * 4)
        else:
            raise last_error

        if not isinstance(result, dict):
            return result
        if result.get("isError"):
            content = result.get("content") or []
            texts = [c.get("text", "") for c in content if isinstance(c, dict)]
            raise RuntimeError("; ".join(texts)[:800])
        return result


def text_result(result) -> str:
    if not isinstance(result, dict):
        return ""
    return "\n".join(
        str(item.get("text", "")) for item in result.get("content", []) if isinstance(item, dict)
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--dry-run", action="store_true", help="Validate and print the plan without writing")
    group.add_argument("--apply", action="store_true", help="Create/update the Crisp Knowledge Base")
    args = parser.parse_args()

    if not DATA.exists():
        print(f"Missing {DATA}", file=sys.stderr)
        return 1
    payload = json.loads(DATA.read_text(encoding="utf-8"))
    articles = payload.get("articles", [])
    if not articles:
        print("No articles in the data file.", file=sys.stderr)
        return 1

    if args.dry_run:
        print(f"TraceLess Help Center · {len(articles)} articles · locale {LOCALE}")
        by_category: dict[str, list[dict]] = {}
        for article in articles:
            by_category.setdefault(article["category"], []).append(article)
        for category, rows in by_category.items():
            print(f"\n{category} ({len(rows)})")
            for row in rows:
                print(f"  {row['tree_path']}  ·  {row['title']}")
        print("\nDry run only. Re-run with --apply after the Crisp Helpdesk exists.")
        return 0

    client = McpClient(MCP_URL)
    print(f"Connected to Crisp MCP for {len(articles)} articles.")
    created = 0
    failed = 0
    for index, article in enumerate(articles, 1):
        if index > 1:
            time.sleep(3.5)
        path = article["tree_path"]
        try:
            client.tool(
                "create_helpdesk_tree_path",
                {"locale": LOCALE, "section": "articles", "tree_path": path},
            )
        except Exception as error:  # noqa: BLE001 - an existing path still gets updated
            message = str(error)
            if "already" not in message.lower() and "exist" not in message.lower():
                print(f"[create] {path}: {message}")
                failed += 1
                continue
        try:
            client.tool(
                "update_helpdesk_tree_path_title",
                {"locale": LOCALE, "section": "articles", "tree_path": path, "title": article["title"]},
            )
            client.tool(
                "update_helpdesk_tree_path_content",
                {"locale": LOCALE, "section": "articles", "tree_path": path, "content": article["body"]},
            )
            created += 1
            print(f"[ok] {path}")
        except Exception as error:  # noqa: BLE001 - report each failed article
            failed += 1
            print(f"[update] {path}: {error}")

    print(f"\nImported/updated {created}; failures {failed}.")
    if failed:
        print("Review the failures above. The Helpdesk must be configured first.", file=sys.stderr)
        return 2
    print("Now enable/refresh Crisp AI and paste crisp-ai-instructions.md into its instructions.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
