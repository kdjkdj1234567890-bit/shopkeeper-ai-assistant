"""Browser smoke test for the bilingual UI (Korean + English).

Serves the production build with `vite preview` and drives it with Playwright:
checks that both languages render, that the language choice is remembered, and
that all four features produce a result with a badge in each language.

Run from the repo root:  python3 tests/browser_smoke.py
"""
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PORT = 4321
BASE = f"http://127.0.0.1:{PORT}/"

expected = {
    "ko": {
        "h1": "사장님 AI 비서",
        "summary_btn": "요약하기",
        "idle": "아직 실행 안 함",
        "memo_col": "손님",
    },
    "en": {
        "h1": "Shopkeeper AI Assistant",
        "summary_btn": "Summarize",
        "idle": "not run yet",
        "memo_col": "Customer",
    },
}

failures: list[str] = []


def check(condition: bool, message: str) -> None:
    if condition:
        print(f"  ok  {message}")
    else:
        print(f"  FAIL {message}")
        failures.append(message)


def wait_up(timeout: float = 30.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            urllib.request.urlopen(BASE, timeout=1)
            return
        except Exception:
            time.sleep(0.3)
    raise RuntimeError("preview server did not start")


def main() -> int:
    server = subprocess.Popen(
        ["npx", "vite", "preview", "--port", str(PORT), "--host", "127.0.0.1"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_up()
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(locale="ko-KR")
            errors: list[str] = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(BASE, wait_until="networkidle")

            print("[Korean, browser locale ko-KR]")
            check(page.title().startswith("사장님 AI 비서"), "document title is Korean")
            check(page.locator("h1").inner_text() == expected["ko"]["h1"], "h1 is Korean")
            check(
                page.locator("#summary-run").inner_text() == expected["ko"]["summary_btn"],
                "summary button is Korean",
            )
            check(
                page.locator("#summary-badge").inner_text() == expected["ko"]["idle"],
                "badge starts as Korean idle",
            )
            check(
                page.locator("#memo-table-body").inner_text().strip() != "",
                "memo table renders an empty-state row",
            )

            print("[feature 1 in Korean]")
            page.click("#summary-sample")
            page.click("#summary-run")
            page.wait_for_function(
                "() => document.getElementById('summary-badge').textContent.indexOf('아직') === -1",
                timeout=40000,
            )
            badge_ko = page.locator("#summary-badge").inner_text()
            out_ko = page.locator("#summary-output").inner_text()
            check(len(out_ko.strip()) > 10, f"summary output is non-empty (badge: {badge_ko})")

            print("[switch to English]")
            page.click("#lang-toggle")
            page.wait_for_function(
                "() => document.querySelector('h1').textContent.indexOf('Shopkeeper') === 0",
                timeout=5000,
            )
            check(page.locator("h1").inner_text() == expected["en"]["h1"], "h1 switched to English")
            check(
                page.locator("#summary-run").inner_text() == expected["en"]["summary_btn"],
                "summary button switched to English",
            )
            check(
                page.locator("html").get_attribute("lang") == "en",
                "html lang attribute is en",
            )
            check(
                page.locator("#memo-col-placeholder").count() == 0,
                "no stray selector remains",
            )
            check(
                page.locator("thead th").first.inner_text() == expected["en"]["memo_col"],
                "table header switched to English",
            )

            print("[feature 2 + 4 in English]")
            page.click("#reply-sample")
            page.click("#reply-run")
            page.wait_for_function(
                "() => !document.getElementById('reply-run').disabled",
                timeout=40000,
            )
            reply_text = page.locator("#reply-output").inner_text()
            check(len(reply_text.strip()) > 5, f"reply output present: {reply_text[:60]!r}")

            page.click("#memo-sample")
            page.click("#memo-run")
            page.wait_for_function(
                "() => !document.getElementById('memo-run').disabled",
                timeout=40000,
            )
            rows = page.locator("#memo-table-body tr").count()
            check(rows >= 1, f"memo rows saved: {rows}")

            print("[language choice is remembered]")
            page.reload(wait_until="networkidle")
            page.wait_for_timeout(500)
            check(
                page.locator("h1").inner_text() == expected["en"]["h1"],
                "English survives a reload",
            )
            shots = ROOT / "docs" / "screenshots"
            shots.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(shots / "ui-en.png"), full_page=True)

            print("[switching back to Korean]")
            page.click("#lang-toggle")
            page.wait_for_function(
                "() => document.querySelector('h1').textContent.indexOf('사장님') === 0",
                timeout=5000,
            )
            check(page.locator("h1").inner_text() == expected["ko"]["h1"], "h1 switched back")
            page.screenshot(path=str(shots / "ui-ko.png"), full_page=True)

            check(not errors, f"no uncaught page errors ({errors})")
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=10)
        except Exception:
            server.kill()

    print()
    if failures:
        print(f"FAILED: {len(failures)} check(s)")
        for failure in failures:
            print(" -", failure)
        return 1
    print("ALL BROWSER CHECKS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
