"""Render-check a Dashy Weekly report in Microsoft Edge via Playwright.

Usage (site already served, e.g. `py -m http.server 8766 --bind 127.0.0.1` from the repo root):
    py browser_check.py <reportNumber> <outDir> [baseUrl]

Checks the header shows Report #N, opens every raw-data <details>, saves a full-page
screenshot of each page to outDir, re-opens a few older reports via the picker, and
prints console errors (failed Supabase reaction fetches are flagged as unrelated).
"""
import io
import sys

from playwright.sync_api import sync_playwright

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
N = int(sys.argv[1])
OUT = sys.argv[2]
BASE = sys.argv[3] if len(sys.argv) > 3 else "http://127.0.0.1:8766/index.html"
ROUTES = ["overview", "debt", "followup", "reviews", "staff"]
OLDER = [N - 1, 56, 36]

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge")
    page = browser.new_page(viewport={"width": 1400, "height": 1000})
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))

    page.goto(BASE + "#/overview")
    page.wait_for_timeout(2500)
    body = page.locator("body").inner_text()
    print(f"header shows Report #{N}:", f"Report #{N}" in body)

    for route in ROUTES:
        page.goto(BASE + "#/" + route)
        page.wait_for_timeout(1800)
        page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
        page.wait_for_timeout(400)
        text = page.locator("body").inner_text()
        outside = text.count("Outside this report")
        page.screenshot(path=f"{OUT}/report{N}_{route}.png", full_page=True)
        print(f"{route}: {len(text)} chars, outside-period tables: {outside}, screenshot {OUT}/report{N}_{route}.png")

    for n in OLDER:
        page.goto(BASE + "#/reviews")
        page.wait_for_timeout(1200)
        page.locator("button:visible", has_text="Report #").first.click()
        page.wait_for_timeout(600)
        btn = page.locator(f'button[data-report="{n}"]')
        if btn.count() == 0:
            print(f"older report #{n}: not in picker")
            continue
        btn.first.click()
        page.wait_for_timeout(1200)
        for route in ROUTES:
            page.goto(BASE + "#/" + route)
            page.wait_for_timeout(900)
        print(f"older report #{n} loads:", f"Report #{n}" in page.locator("body").inner_text())

    # leave the picker back on the new report for whoever opens the browser next
    page.goto(BASE + "#/overview")
    page.wait_for_timeout(1000)
    page.locator("button:visible", has_text="Report #").first.click()
    page.wait_for_timeout(600)
    page.locator(f'button[data-report="{N}"]').first.click()
    page.wait_for_timeout(600)
    browser.close()

real = [e for e in errors if "loadReactions" not in e and "ERR_NAME_NOT_RESOLVED" not in e]
unrelated = len(errors) - len(real)
print("console errors:", real if real else "none", f"({unrelated} unrelated reaction-fetch errors)" if unrelated else "")
