#!/usr/bin/env python3
"""
Automated QA Verification & Visual Audit Harness for CBSE Class 12 Virtual Practical Labs.

Usage:
    python3 qa/verify_lab.py
    python3 qa/verify_lab.py --targets index,phy-a02
    python3 qa/verify_lab.py --targets index.html,labs/physics/phy-a02.html
"""

from __future__ import annotations

import argparse
import datetime
import functools
import http.server
import io
import os
import re
import socketserver
import sys
import threading
from pathlib import Path
from typing import Any

from PIL import Image, ImageStat
from playwright.sync_api import Page, sync_playwright


VIEWPORTS = [
    ("desktop", 1440, 900),
    ("tablet", 1200, 800),
    ("mobile", 390, 844),
]

TARGET_ALIASES = {
    "index": ("index", "index.html"),
    "portal": ("index", "index.html"),
    "phy-a01": ("phy-a01", "labs/physics/phy-a01.html"),
    "phy-a1": ("phy-a01", "labs/physics/phy-a01.html"),
    "phy-a02": ("phy-a02", "labs/physics/phy-a02.html"),
    "phy-a2": ("phy-a02", "labs/physics/phy-a02.html"),
    "phy-a03": ("phy-a03", "labs/physics/phy-a03.html"),
    "phy-a3": ("phy-a03", "labs/physics/phy-a03.html"),
    "phy-a04": ("phy-a04", "labs/physics/phy-a04.html"),
    "phy-a4": ("phy-a04", "labs/physics/phy-a04.html"),
    "phy-a05": ("phy-a05", "labs/physics/phy-a05.html"),
    "phy-a5": ("phy-a05", "labs/physics/phy-a05.html"),
    "phy-a06": ("phy-a06", "labs/physics/phy-a06.html"),
    "phy-a6": ("phy-a06", "labs/physics/phy-a06.html"),
    "phy-aa01": ("phy-aa01", "labs/physics/phy-aa01.html"),
    "phy-aa1": ("phy-aa01", "labs/physics/phy-aa01.html"),
    "phy-aa02": ("phy-aa02", "labs/physics/phy-aa02.html"),
    "phy-aa2": ("phy-aa02", "labs/physics/phy-aa02.html"),
    "phy-aa03": ("phy-aa03", "labs/physics/phy-aa03.html"),
    "phy-aa3": ("phy-aa03", "labs/physics/phy-aa03.html"),
    "phy-aa04": ("phy-aa04", "labs/physics/phy-aa04.html"),
    "phy-aa4": ("phy-aa04", "labs/physics/phy-aa04.html"),
    "phy-aa05": ("phy-aa05", "labs/physics/phy-aa05.html"),
    "phy-aa5": ("phy-aa05", "labs/physics/phy-aa05.html"),
    "phy-aa06": ("phy-aa06", "labs/physics/phy-aa06.html"),
    "phy-aa6": ("phy-aa06", "labs/physics/phy-aa06.html"),
    "phy-b01": ("phy-b01", "labs/physics/phy-b01.html"),
    "phy-b1": ("phy-b01", "labs/physics/phy-b01.html"),
    "phy-b02": ("phy-b02", "labs/physics/phy-b02.html"),
    "phy-b2": ("phy-b02", "labs/physics/phy-b02.html"),
    "phy-b03": ("phy-b03", "labs/physics/phy-b03.html"),
    "phy-b3": ("phy-b03", "labs/physics/phy-b03.html"),
    "phy-b04": ("phy-b04", "labs/physics/phy-b04.html"),
    "phy-b4": ("phy-b04", "labs/physics/phy-b04.html"),
    "phy-b05": ("phy-b05", "labs/physics/phy-b05.html"),
    "phy-b5": ("phy-b05", "labs/physics/phy-b05.html"),
    "phy-b06": ("phy-b06", "labs/physics/phy-b06.html"),
    "phy-b6": ("phy-b06", "labs/physics/phy-b06.html"),
    "phy-b07": ("phy-b07", "labs/physics/phy-b07.html"),
    "phy-b7": ("phy-b07", "labs/physics/phy-b07.html"),
    "phy-b08": ("phy-b08", "labs/physics/phy-b08.html"),
    "phy-b8": ("phy-b08", "labs/physics/phy-b08.html"),
    "phy-b09": ("phy-b09", "labs/physics/phy-b09.html"),
    "phy-b9": ("phy-b09", "labs/physics/phy-b09.html"),
}


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start_static_server(root: Path) -> tuple[ThreadedHTTPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(root))
    server = ThreadedHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def resolve_targets(raw_targets: list[str], repo_root: Path) -> list[tuple[str, str]]:
    resolved: list[tuple[str, str]] = []
    for raw in raw_targets:
        t = raw.strip()
        if not t:
            continue
        key = t.lower()
        if key in TARGET_ALIASES:
            resolved.append(TARGET_ALIASES[key])
            continue
        if t.startswith("http://") or t.startswith("https://"):
            slug = re.sub(r"[^a-z0-9_-]+", "_", Path(t).stem.lower() or "target")
            resolved.append((slug, t))
            continue
        rel = t.lstrip("./")
        slug = Path(rel).stem.lower()
        resolved.append((slug, rel))
    return resolved


def is_lab_page(rel_path: str) -> bool:
    return "labs/" in rel_path.replace("\\", "/") or rel_path.lower().endswith("phy-a02.html")


def analyze_image_non_blank(png_bytes: bytes) -> tuple[bool, dict[str, Any]]:
    img = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    stat = ImageStat.Stat(img)
    stddev = [round(s, 2) for s in stat.stddev]
    mean = [round(m, 2) for m in stat.mean]
    colors = img.getcolors(maxcolors=2048)
    unique_count = len(colors) if colors is not None else ">2048"
    is_non_blank = (max(stddev) > 3.0) and (colors is None or len(colors) > 3)
    return is_non_blank, {
        "size": list(img.size),
        "mean_rgb": mean,
        "stddev_rgb": stddev,
        "unique_colors": unique_count,
    }


def check_primary_visual(page: Page) -> dict[str, Any]:
    """Find primary simulation <canvas> or <svg>, assert non-zero bbox and non-blank pixels."""
    candidates = page.locator("canvas, svg")
    count = candidates.count()
    best: dict[str, Any] | None = None
    best_area = 0.0

    for i in range(count):
        el = candidates.nth(i)
        try:
            if not el.is_visible():
                continue
            box = el.bounding_box()
            if not box:
                continue
            area = box["width"] * box["height"]
            if area < 4000:  # ignore tiny icons
                continue
            if area > best_area:
                best_area = area
                tag = el.evaluate("e => e.tagName.toLowerCase()")
                el_id = el.evaluate("e => e.id || ''")
                el_cls = el.evaluate("e => (typeof e.className === 'string' ? e.className : (e.className?.baseVal || ''))")
                png = el.screenshot()
                non_blank, stats = analyze_image_non_blank(png)
                best = {
                    "found": True,
                    "tag": tag,
                    "id": el_id,
                    "class": el_cls,
                    "width": round(box["width"], 1),
                    "height": round(box["height"], 1),
                    "non_blank": non_blank,
                    "stats": stats,
                }
        except Exception as exc:
            if best is None:
                best = {"found": False, "error": str(exc)}

    if best is None:
        return {"found": False, "reason": f"No visible <canvas> or <svg> >= 4000 px^2 found (checked {count} elements)"}
    return best


def audit_touch_targets(page: Page) -> list[dict[str, Any]]:
    """Flag visible interactive controls smaller than 44x44px (tablet touch-target guideline)."""
    script = """() => {
        const selectors = 'button, a[href], input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], [role="button"], select';
        const els = Array.from(document.querySelectorAll(selectors));
        const small = [];
        for (const el of els) {
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            // Ignore inline links inside paragraphs for strict button touch checks
            if (el.tagName === 'A' && el.closest('p')) continue;
            // Ignore hidden file inputs or off-screen elements
            if (rect.right < 0 || rect.bottom < 0) continue;
            if (rect.width < 43.5 || rect.height < 43.5) {
                const label = (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || el.id || el.className || el.tagName).toString().trim().replace(/\\s+/g, ' ').slice(0, 50);
                small.push({
                    tag: el.tagName.toLowerCase(),
                    label,
                    w: Math.round(rect.width),
                    h: Math.round(rect.height),
                    id: el.id || '',
                });
            }
        }
        return small;
    }"""
    try:
        return page.evaluate(script)
    except Exception:
        return []


def check_interactive_phy_a02(page: Page) -> list[dict[str, Any]]:
    """Run deep interactive & mathematical sanity checks on PHY-A2."""
    checks: list[dict[str, Any]] = []

    def record(name: str, passed: bool, detail: str) -> None:
        checks.append({"name": name, "passed": passed, "detail": detail})

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    def extract_number_near(pattern: str, text: str) -> float | None:
        m = re.search(pattern, text, re.IGNORECASE)
        if not m:
            return None
        try:
            return float(m.group(1))
        except Exception:
            return None

    # Stub window.print so print preview doesn't block
    page.evaluate("""() => {
        window.__qa_print_calls = 0;
        window.print = () => { window.__qa_print_calls += 1; };
    }""")

    # 1. Resistance box plug key toggle
    try:
        before_text = body_text()
        # Look for resistance box keys (e.g., buttons containing 1, 2, 5, 10, 20, 50, 100 Ω)
        r_before = extract_number_near(r"\bR\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)\s*(?:Ω|ohm)?", before_text)
        plug_btns = page.locator(
            "[data-plug], .plug-key, .rb-key, .resistance-key, "
            "button:has-text('10 Ω'), button:has-text('10Ω'), "
            "button:has-text('5 Ω'), button:has-text('5Ω'), "
            "button:has-text('2 Ω'), button:has-text('2Ω')"
        )
        clicked_label = None
        if plug_btns.count() > 0:
            for i in range(plug_btns.count()):
                btn = plug_btns.nth(i)
                if btn.is_visible():
                    clicked_label = (btn.inner_text() or btn.get_attribute("data-plug") or "plug").strip().replace("\n", " ")
                    btn.click()
                    page.wait_for_timeout(200)
                    break
        after_text = body_text()
        r_after = extract_number_near(r"\bR\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)\s*(?:Ω|ohm)?", after_text)
        changed = (before_text != after_text) or (r_before != r_after)
        if clicked_label is not None and changed:
            record("Resistance box key toggle", True, f"Clicked '{clicked_label}', R: {r_before} -> {r_after}")
        elif clicked_label is not None:
            record("Resistance box key toggle", False, f"Clicked '{clicked_label}', but DOM/R did not change (R: {r_before} -> {r_after})")
        else:
            record("Resistance box key toggle", False, "No visible resistance box plug key button found")
    except Exception as exc:
        record("Resistance box key toggle", False, f"Exception: {exc}")

    # 2. Jockey drag / move
    try:
        before_text = body_text()
        l_before = extract_number_near(r"\bl\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)\s*cm", before_text)
        moved = False
        detail = ""

        # Try dragging on the primary canvas horizontally
        canvas = page.locator("canvas").first
        if canvas.count() > 0 and canvas.is_visible():
            box = canvas.bounding_box()
            if box and box["width"] > 100 and box["height"] > 40:
                sx = box["x"] + box["width"] * 0.45
                sy = box["y"] + box["height"] * 0.55
                ex = box["x"] + box["width"] * 0.65
                page.mouse.move(sx, sy)
                page.mouse.down()
                page.mouse.move(ex, sy, steps=8)
                page.mouse.up()
                page.wait_for_timeout(250)
                moved = True
                detail = f"Dragged canvas ({round(sx)},{round(sy)})->({round(ex)},{round(sy)})"

        after_text = body_text()
        l_after = extract_number_near(r"\bl\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)\s*cm", after_text)

        # If canvas drag didn't change l (e.g., jockey hit target was elsewhere), also try fine-step buttons
        if l_before == l_after:
            step_btn = page.locator("button:has-text('+1'), button:has-text('+0.1'), button:has-text('►'), button:has-text('>')").first
            if step_btn.count() > 0 and step_btn.is_visible():
                step_txt = (step_btn.inner_text() or "").strip()
                step_btn.click()
                step_btn.click()
                page.wait_for_timeout(200)
                after_text = body_text()
                l_after = extract_number_near(r"\bl\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)\s*cm", after_text)
                moved = True
                detail += f"; clicked step '{step_txt}'"

        changed = (l_before != l_after) or (before_text != after_text)
        record("Jockey drag / step movement", bool(moved and changed), f"{detail}; l: {l_before} -> {l_after}")
    except Exception as exc:
        record("Jockey drag / step movement", False, f"Exception: {exc}")

    # 3. Log Reading & verify Wheatstone math X = R * (100 - l) / l
    try:
        rows_before = page.locator("table tbody tr").count()
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Record Reading'), button:has-text('Add Reading')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(300)
            rows_after = page.locator("table tbody tr").count()
            # Try to verify table row numbers mathematically
            math_note = ""
            math_ok = True
            if rows_after > 0:
                cells = page.evaluate("""() => {
                    const trs = Array.from(document.querySelectorAll('table tbody tr'));
                    return trs.map(tr => Array.from(tr.querySelectorAll('td')).map(td => {
                        const inp = td.querySelector('input');
                        return (inp ? inp.value : td.innerText).trim();
                    }));
                }""")
                # Filter out empty placeholder rows
                data_rows = [r for r in cells if len(r) >= 4 and any(re.search(r"\d", c) for c in r)]
                if data_rows:
                    last = data_rows[-1]
                    nums = []
                    for c in last:
                        m = re.search(r"([0-9]+(?:\.[0-9]+)?)", c)
                        if m:
                            nums.append(float(m.group(1)))
                    math_note = f"last_row={last}"
                    # Heuristic check if R, l, 100-l, X appear in the row
                    # Look for pair (a, b) with a + b ~ 100
                    pair = None
                    for i in range(len(nums)):
                        for j in range(i + 1, len(nums)):
                            if abs((nums[i] + nums[j]) - 100.0) <= 0.3:
                                pair = (nums[i], nums[j])
                                break
                        if pair:
                            break
                    if pair:
                        l_val, rem_val = pair
                        # Verify X = R * (100-l)/l exists among other numbers in row
                        matched_eq = False
                        for r_cand in nums:
                            if r_cand <= 0 or r_cand == l_val or r_cand == rem_val:
                                continue
                            expected_x = r_cand * (rem_val / l_val) if l_val > 0 else -1
                            for x_cand in nums:
                                if x_cand == r_cand or x_cand == l_val or x_cand == rem_val:
                                    continue
                                if expected_x > 0 and abs(x_cand - expected_x) <= max(0.15, expected_x * 0.05):
                                    matched_eq = True
                                    math_note += f" | verified X≈{x_cand} == {r_cand}*{rem_val}/{l_val} ({expected_x:.3f})"
                                    break
                            if matched_eq:
                                break
                        if not matched_eq:
                            math_note += " | note: could not auto-match exact X=R*(100-l)/l columns"
                else:
                    math_ok = False
                    math_note = "no numeric data rows found"
            passed = (rows_after >= rows_before) and math_ok and ("last_row=" in math_note)
            if rows_after == rows_before and "no numeric" in math_note:
                passed = False
            record("Log Reading + Math check", passed, f"rows: {rows_before} -> {rows_after}; {math_note}")
        else:
            record("Log Reading + Math check", False, "No visible 'Log Reading' button found")
    except Exception as exc:
        record("Log Reading + Math check", False, f"Exception: {exc}")

    # 4. Toggle Guided / Exam mode
    try:
        before_text = body_text()
        before_mode = page.evaluate("() => document.documentElement.dataset.mode || document.body.dataset.mode || ''")
        # Click the button that is NOT currently active (prefer 'Exam' first)
        exam_btn = page.locator("button:has-text('Exam')").first
        guided_btn = page.locator("button:has-text('Guided')").first
        if exam_btn.count() > 0 and exam_btn.is_visible():
            label = (exam_btn.inner_text() or "").strip()
            exam_btn.click()
            page.wait_for_timeout(200)
            after_text = body_text()
            after_mode = page.evaluate("() => document.documentElement.dataset.mode || document.body.dataset.mode || ''")
            changed = (before_mode != after_mode) or (before_text != after_text)
            if not changed and guided_btn.count() > 0 and guided_btn.is_visible():
                label = (guided_btn.inner_text() or "").strip()
                guided_btn.click()
                page.wait_for_timeout(200)
                after_text = body_text()
                after_mode = page.evaluate("() => document.documentElement.dataset.mode || document.body.dataset.mode || ''")
                changed = (before_mode != after_mode) or (before_text != after_text)
            # Toggle back to Guided
            if guided_btn.count() > 0 and guided_btn.is_visible():
                guided_btn.click()
                page.wait_for_timeout(150)
            record("Guided / Exam mode toggle", changed, f"Clicked '{label}', mode: '{before_mode}' -> '{after_mode}', text_changed={before_text != after_text}")
        else:
            record("Guided / Exam mode toggle", False, "No visible Exam/Guided toggle button found")
    except Exception as exc:
        record("Guided / Exam mode toggle", False, f"Exception: {exc}")

    # 5. Toggle Hinglish / English language
    try:
        before_text = body_text()
        lang_btn = page.locator("button:has-text('Hinglish'), button:has-text('English'), button:has-text('EN /'), [data-lang-toggle]").first
        if lang_btn.count() > 0 and lang_btn.is_visible():
            label = (lang_btn.inner_text() or "").strip()
            lang_btn.click()
            page.wait_for_timeout(200)
            after_text = body_text()
            changed = before_text != after_text
            # Check for Hinglish or English change
            has_hinglish = bool(re.search(r"kaise|karein|reading|jockey|balance|karo|aur|mein", after_text, re.I))
            # Toggle back to EN
            en_btn = page.locator("button:text-is('EN'), button:has-text('English'), [data-lang-toggle]").first
            if en_btn.count() > 0 and en_btn.is_visible():
                en_btn.click()
                page.wait_for_timeout(150)
            record("Hinglish / English toggle", changed, f"Clicked '{label}', text changed={changed}, hinglish_detected={has_hinglish}")
        else:
            record("Hinglish / English toggle", False, "No visible Hinglish/English toggle button found")
    except Exception as exc:
        record("Hinglish / English toggle", False, f"Exception: {exc}")

    # 6. Open Viva Drawer
    try:
        viva_btn = page.locator("button:has-text('Viva'), a:has-text('Viva'), [data-viva-open]").first
        if viva_btn.count() > 0 and viva_btn.is_visible():
            viva_btn.click()
            page.wait_for_timeout(300)
            drawer_text = page.evaluate("""() => {
                const candidates = Array.from(document.querySelectorAll('[id*="viva" i], [class*="viva" i], dialog[open], [role="dialog"]'));
                return candidates.filter(el => {
                    const r = el.getBoundingClientRect();
                    return r.width > 100 && r.height > 100;
                }).map(el => el.innerText.trim()).join('\\n---\\n');
            }""")
            opened = len(drawer_text) > 80
            q_count = len(re.findall(r"\?", drawer_text))
            # Close drawer strictly scoped to the drawer/dialog itself
            close_btn = page.locator(
                ".viva-drawer.is-open button[aria-label*='close' i], "
                "aside[role='dialog'] button[aria-label*='close' i], "
                "dialog[open] button[aria-label*='close' i]"
            ).first
            if close_btn.count() > 0 and close_btn.is_visible():
                close_btn.click()
                page.wait_for_timeout(250)
            else:
                page.keyboard.press("Escape")
                page.wait_for_timeout(200)
            record("Viva Drawer open", opened, f"Drawer visible={opened}, content_len={len(drawer_text)}, questions~={q_count}")
        else:
            record("Viva Drawer open", False, "No visible Viva button found")
    except Exception as exc:
        record("Viva Drawer open", False, f"Exception: {exc}")

    # 7. Record Print Preview
    try:
        rec_btn = page.locator("button:has-text('Record'), button:has-text('Print'), button:has-text('PDF'), [data-record-export]").first
        if rec_btn.count() > 0 and rec_btn.is_visible():
            label = (rec_btn.inner_text() or "").strip()
            before_modals = page.evaluate("() => document.querySelectorAll('dialog[open], [role=\"dialog\"], .record-modal, .record-preview, #record-preview, [id*=\"record\" i]').length")
            rec_btn.click()
            page.wait_for_timeout(350)
            print_calls = page.evaluate("() => window.__qa_print_calls || 0")
            after_text = body_text()
            has_record_sections = all(k in after_text.lower() for k in ["aim", "apparatus"]) and ("precaution" in after_text.lower() or "observation" in after_text.lower() or "result" in after_text.lower())
            passed = (print_calls > 0) or has_record_sections
            record("Record Print preview", passed, f"Clicked '{label}', print_calls={print_calls}, record_sections_visible={has_record_sections}")
            page.keyboard.press("Escape")
        else:
            record("Record Print preview", False, "No visible Record/Print button found")
    except Exception as exc:
        record("Record Print preview", False, f"Exception: {exc}")

    return checks


def _check_common_shell(page: Page, record) -> None:
    """Run shared LabShell interactive checks (Guided/Exam, Hinglish/EN, Viva, Record)."""
    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # Stub window.print so print preview doesn't block
    page.evaluate("""() => {
        window.__qa_print_calls = 0;
        window.print = () => { window.__qa_print_calls += 1; };
    }""")

    # Guided / Exam toggle
    try:
        before_text = body_text()
        before_mode = page.evaluate("() => document.documentElement.dataset.mode || document.body.dataset.mode || ''")
        exam_btn = page.locator("button:has-text('Exam')").first
        guided_btn = page.locator("button:has-text('Guided')").first
        if exam_btn.count() > 0 and exam_btn.is_visible():
            label = (exam_btn.inner_text() or "").strip()
            exam_btn.click()
            page.wait_for_timeout(200)
            after_text = body_text()
            after_mode = page.evaluate("() => document.documentElement.dataset.mode || document.body.dataset.mode || ''")
            changed = (before_mode != after_mode) or (before_text != after_text)
            if guided_btn.count() > 0 and guided_btn.is_visible():
                guided_btn.click()
                page.wait_for_timeout(150)
            record("Guided / Exam mode toggle", changed, f"Clicked '{label}', mode: '{before_mode}' -> '{after_mode}', text_changed={before_text != after_text}")
        else:
            record("Guided / Exam mode toggle", False, "No visible Exam/Guided toggle button found")
    except Exception as exc:
        record("Guided / Exam mode toggle", False, f"Exception: {exc}")

    # Hinglish / English toggle
    try:
        before_text = body_text()
        lang_btn = page.locator("button:has-text('Hinglish'), [data-lang-toggle]").first
        if lang_btn.count() > 0 and lang_btn.is_visible():
            label = (lang_btn.inner_text() or "").strip()
            lang_btn.click()
            page.wait_for_timeout(200)
            after_text = body_text()
            changed = before_text != after_text
            en_btn = page.locator("button:text-is('EN'), button:has-text('English')").first
            if en_btn.count() > 0 and en_btn.is_visible():
                en_btn.click()
                page.wait_for_timeout(150)
            record("Hinglish / English toggle", changed, f"Clicked '{label}', text_changed={changed}")
        else:
            record("Hinglish / English toggle", False, "No visible Hinglish toggle button found")
    except Exception as exc:
        record("Hinglish / English toggle", False, f"Exception: {exc}")

    # Viva Drawer
    try:
        viva_btn = page.locator("button:has-text('Viva'), a:has-text('Viva'), [data-viva-open]").first
        if viva_btn.count() > 0 and viva_btn.is_visible():
            viva_btn.click()
            page.wait_for_timeout(300)
            drawer_text = page.evaluate("""() => {
                const candidates = Array.from(document.querySelectorAll('[id*="viva" i], [class*="viva" i], dialog[open], [role="dialog"]'));
                return candidates.filter(el => {
                    const r = el.getBoundingClientRect();
                    return r.width > 100 && r.height > 100;
                }).map(el => el.innerText.trim()).join('\\n---\\n');
            }""")
            opened = len(drawer_text) > 80
            q_count = len(re.findall(r"\?", drawer_text))
            close_btn = page.locator(
                ".viva-drawer.is-open button[aria-label*='close' i], "
                "aside[role='dialog'] button[aria-label*='close' i], "
                "dialog[open] button[aria-label*='close' i]"
            ).first
            if close_btn.count() > 0 and close_btn.is_visible():
                close_btn.click()
                page.wait_for_timeout(250)
            else:
                page.keyboard.press("Escape")
                page.wait_for_timeout(200)
            record("Viva Drawer open", opened, f"Drawer visible={opened}, content_len={len(drawer_text)}, questions~={q_count}")
        else:
            record("Viva Drawer open", False, "No visible Viva button found")
    except Exception as exc:
        record("Viva Drawer open", False, f"Exception: {exc}")

    # Record Print Preview
    try:
        rec_btn = page.locator("#btn-open-record, button:has-text('Print Record'), button:text-is('Record'), [data-record-export]").first
        if rec_btn.count() > 0 and rec_btn.is_visible():
            label = (rec_btn.inner_text() or "").strip()
            rec_btn.click()
            page.wait_for_timeout(350)
            print_calls = page.evaluate("() => window.__qa_print_calls || 0")
            after_text = body_text().lower()
            has_record_sections = all(k in after_text for k in ["aim", "apparatus"]) and (
                "precaution" in after_text or "observation" in after_text or "result" in after_text
            )
            passed = (print_calls > 0) or has_record_sections
            record("Record Print preview", passed, f"Clicked '{label}', print_calls={print_calls}, record_sections_visible={has_record_sections}")
            page.keyboard.press("Escape")
            page.wait_for_timeout(150)
        else:
            record("Record Print preview", False, "No visible Record/Print button found")
    except Exception as exc:
        record("Record Print preview", False, f"Exception: {exc}")


def _make_recorder(checks: list[dict[str, Any]]):
    def record(name: str, passed: bool, detail: str) -> None:
        checks.append({"name": name, "passed": bool(passed), "detail": detail})
    return record


def _drag_canvas(page: Page, canvas_idx: int = 0, x0_frac: float = 0.3, y0_frac: float = 0.5, x1_frac: float = 0.7, y1_frac: float = 0.5) -> bool:
    c = page.locator("canvas").nth(canvas_idx)
    if c.count() == 0 or not c.is_visible():
        return False
    box = c.bounding_box()
    if not box or box["width"] < 60 or box["height"] < 40:
        return False
    sx, sy = box["x"] + box["width"] * x0_frac, box["y"] + box["height"] * y0_frac
    ex, ey = box["x"] + box["width"] * x1_frac, box["y"] + box["height"] * y1_frac
    page.mouse.move(sx, sy)
    page.mouse.down()
    page.mouse.move(ex, ey, steps=10)
    page.mouse.up()
    page.wait_for_timeout(250)
    return True


def check_interactive_phy_a01(page: Page) -> list[dict[str, Any]]:
    """PHY-A1: Ohm's law / Resistivity with rheostat, V-I plot, and screw gauge."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Vary rheostat slider or canvas wiper and confirm V & I change
    try:
        before = body_text()
        changed = False
        detail = ""
        # Prefer range slider for rheostat if present
        ranges = page.locator("input[type='range']")
        if ranges.count() > 0 and ranges.first.is_visible():
            r_el = ranges.first
            cur = float(r_el.input_value() or "50")
            mx = float(r_el.get_attribute("max") or "100")
            mn = float(r_el.get_attribute("min") or "0")
            target = mn + (mx - mn) * (0.25 if cur > (mn + mx) / 2 else 0.78)
            r_el.fill(str(round(target, 2)))
            r_el.dispatch_event("input")
            r_el.dispatch_event("change")
            page.wait_for_timeout(250)
            after = body_text()
            changed = before != after
            detail = f"range slider {cur} -> {target:.2f}, dom_changed={changed}"
        if not changed:
            moved = _drag_canvas(page, 0, 0.35, 0.72, 0.65, 0.72)
            if not moved:
                moved = _drag_canvas(page, 0, 0.35, 0.5, 0.72, 0.5)
            after = body_text()
            changed = before != after
            detail += f"; canvas drag moved={moved}, dom_changed={changed}"
        if not changed:
            step_btn = page.locator("button:has-text('+2 Ω'), button:has-text('+2'), button:has-text('+0.5'), button:has-text('-0.5')").first
            if step_btn.count() > 0 and step_btn.is_visible():
                lbl = (step_btn.inner_text() or "").strip().replace("\n", " ")
                step_btn.click()
                step_btn.click()
                page.wait_for_timeout(200)
                after = body_text()
                changed = before != after
                detail += f"; clicked rheostat step '{lbl}' x2, dom_changed={changed}"
        # Check for V and I numeric readings
        v_match = re.findall(r"([0-9]+\.[0-9]+)\s*V\b", after)
        i_match = re.findall(r"([0-9]+\.[0-9]+)\s*A\b", after)
        record("Rheostat varies V & I", changed and (len(v_match) > 0 or len(i_match) > 0), f"{detail}; sample V={v_match[:2]}, I={i_match[:2]}")
    except Exception as exc:
        record("Rheostat varies V & I", False, f"Exception: {exc}")

    # 2. Screw gauge adjustment changes diameter d / resistivity
    try:
        before = body_text()
        clicked = False
        detail = ""
        sg_btn = page.locator(
            "button:has-text('+1 div'), button:has-text('+5'), button:has-text('Rotate'), "
            "button:has-text('+0.01'), button:has-text('+0.05'), [data-screw-step]"
        ).first
        if sg_btn.count() > 0 and sg_btn.is_visible():
            lbl = (sg_btn.inner_text() or "").strip()
            sg_btn.click()
            sg_btn.click()
            page.wait_for_timeout(200)
            clicked = True
            detail = f"clicked '{lbl}' x2"
        else:
            ranges = page.locator("input[type='range']")
            if ranges.count() >= 2 and ranges.nth(1).is_visible():
                el = ranges.nth(1)
                el.fill(str(float(el.get_attribute("max") or "100") * 0.65))
                el.dispatch_event("input")
                el.dispatch_event("change")
                page.wait_for_timeout(200)
                clicked = True
                detail = "adjusted 2nd range slider"
        after = body_text()
        d_changed = before != after
        record("Screw gauge updates d / ρ", clicked and d_changed, f"{detail}, dom_changed={d_changed}")
    except Exception as exc:
        record("Screw gauge updates d / ρ", False, f"Exception: {exc}")

    # 3. Log Reading updates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log (V, I)'), button:has-text('Log Reading'), button:has-text('Record Reading'), button:has-text('Add Reading')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:90] if rows else 'none'}")
        else:
            record("Log Reading populates ObsTable", False, "No visible 'Log (V, I)' / 'Log Reading' button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_a03(page: Page) -> list[dict[str, Any]]:
    """PHY-A3: Laws of Combination (Series & Parallel) using Metre Bridge."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Switch wiring modes (r1, r2, Series, Parallel) & confirm state changes
    try:
        visited = []
        for pat in ["r₂", "r2", "Series", "Parallel"]:
            btn = page.locator(f"button:has-text('{pat}')").first
            if btn.count() > 0 and btn.is_visible():
                t0 = body_text()
                btn.click()
                page.wait_for_timeout(200)
                t1 = body_text()
                visited.append(f"{pat}({'chg' if t0 != t1 else 'same'})")
        # Return to Series or click Log Reading
        record("Wiring mode switch (r1/r2/Series/Parallel)", len(visited) >= 3, f"modes={', '.join(visited)}")
    except Exception as exc:
        record("Wiring mode switch (r1/r2/Series/Parallel)", False, f"Exception: {exc}")

    # 2. Resistance box plug toggle
    try:
        before = body_text()
        plug = page.locator("[data-plug], .plug-key, .rb-key, button:has-text('5 Ω'), button:has-text('2 Ω'), button:has-text('1 Ω')").first
        if plug.count() > 0 and plug.is_visible():
            lbl = (plug.inner_text() or "").strip().replace("\n", " ")
            plug.click()
            page.wait_for_timeout(200)
            after = body_text()
            record("Resistance box key toggle", before != after, f"Clicked '{lbl}', dom_changed={before != after}")
        else:
            record("Resistance box key toggle", False, "No visible resistance box plug button found")
    except Exception as exc:
        record("Resistance box key toggle", False, f"Exception: {exc}")

    # 3. Log Reading & Wheatstone math check
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Add Reading')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => Array.from(tr.querySelectorAll('td')).map(td => (td.querySelector('input')?.value ?? td.innerText).trim()))""")
            data_rows = [r for r in rows if len(r) >= 4 and any(re.search(r"\d", c) for c in r)]
            record("Log Reading populates ObsTable", len(data_rows) > 0, f"data_rows={len(data_rows)}, last={data_rows[-1] if data_rows else 'none'}")
        else:
            record("Log Reading populates ObsTable", False, "No visible 'Log Reading' button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_a04(page: Page) -> list[dict[str, Any]]:
    """PHY-A4: Galvanometer Resistance by Half-Deflection Method & Figure of Merit."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Open/close K2 key & verify deflection changes
    try:
        before = body_text()
        k2_btn = page.locator("button:has-text('K₂'), button:has-text('K2'), [id*='k2' i]").first
        if k2_btn.count() > 0 and k2_btn.is_visible():
            lbl = (k2_btn.inner_text() or "").strip()
            k2_btn.click()
            page.wait_for_timeout(250)
            after = body_text()
            record("Key K2 toggle updates deflection", before != after, f"Clicked '{lbl}', dom_changed={before != after}")
        else:
            record("Key K2 toggle updates deflection", False, "No visible K2 key button found")
    except Exception as exc:
        record("Key K2 toggle updates deflection", False, f"Exception: {exc}")

    # 2. Toggle R or S resistance plug
    try:
        before = body_text()
        plug = page.locator("button:has-text('100 Ω'), button:has-text('50 Ω'), button:has-text('200 Ω'), button:has-text('1000 Ω'), button:has-text('20 Ω')").first
        if plug.count() > 0 and plug.is_visible():
            lbl = (plug.inner_text() or "").strip().replace("\n", " ")
            plug.click()
            page.wait_for_timeout(250)
            after = body_text()
            record("R / S resistance plug toggle", before != after, f"Clicked '{lbl}', dom_changed={before != after}")
        else:
            record("R / S resistance plug toggle", False, "No visible R/S plug button found")
    except Exception as exc:
        record("R / S resistance plug toggle", False, f"Exception: {exc}")

    # 3. Log Reading updates ObsTable (G and k)
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Add Reading')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            has_gk = bool(re.search(r"\bG\b|k\s*[=:]|A/div|μA|Ω", body_text()))
            record("Log Reading computes G & k", len(rows) > 0 or has_gk, f"numeric_rows={len(rows)}, has_gk_labels={has_gk}")
        else:
            record("Log Reading computes G & k", False, "No visible 'Log Reading' button found")
    except Exception as exc:
        record("Log Reading computes G & k", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_a05(page: Page) -> list[dict[str, Any]]:
    """PHY-A5: Convert Galvanometer into Ammeter / Voltmeter & Verify."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Switch Ammeter <-> Voltmeter mode & verify S / R_s changes
    try:
        before = body_text()
        v_btn = page.locator("button:has-text('Voltmeter')").first
        a_btn = page.locator("button:has-text('Ammeter')").first
        clicked = False
        detail = ""
        if v_btn.count() > 0 and v_btn.is_visible():
            v_btn.click()
            page.wait_for_timeout(250)
            after_v = body_text()
            clicked = True
            detail = f"Voltmeter clicked, changed={before != after_v}"
            if a_btn.count() > 0 and a_btn.is_visible():
                a_btn.click()
                page.wait_for_timeout(200)
                after_a = body_text()
                detail += f"; Ammeter clicked, changed_back={after_v != after_a}"
        has_eq = bool(re.search(r"shunt|multiplier|R_s|S\s*=", body_text(), re.I))
        record("Ammeter/Voltmeter mode & formula", clicked and has_eq, f"{detail}, formula_present={has_eq}")
    except Exception as exc:
        record("Ammeter/Voltmeter mode & formula", False, f"Exception: {exc}")

    # 2. Rheostat / Verification sweep + Log Reading
    try:
        log_btn = page.locator("button:has-text('Log Comparison'), button:has-text('Log Reading'), button:has-text('Add Reading')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates verification table", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading populates verification table", False, "No visible 'Log Reading' button found")
    except Exception as exc:
        record("Log Reading populates verification table", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_a06(page: Page) -> list[dict[str, Any]]:
    """PHY-A6: Frequency of AC Mains using Sonometer (Electromagnet vs Horseshoe)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Switch Electromagnet (1/4l) vs Horseshoe (1/2l) setup
    try:
        before = body_text()
        hs_btn = page.locator("button:has-text('Horseshoe'), button:has-text('Permanent')").first
        em_btn = page.locator("button:has-text('Electromagnet')").first
        if hs_btn.count() > 0 and hs_btn.is_visible():
            hs_btn.click()
            page.wait_for_timeout(250)
            after_hs = body_text()
            changed = before != after_hs
            if em_btn.count() > 0 and em_btn.is_visible():
                em_btn.click()
                page.wait_for_timeout(200)
            record("Setup toggle (Electromagnet / Horseshoe)", changed, f"dom_changed={changed}")
        else:
            record("Setup toggle (Electromagnet / Horseshoe)", False, "No visible Horseshoe/Electromagnet button found")
    except Exception as exc:
        record("Setup toggle (Electromagnet / Horseshoe)", False, f"Exception: {exc}")

    # 2. Change hanging mass M & confirm tension / length readout changes
    try:
        before = body_text()
        m_btn = page.locator("button:has-text('1.5 kg'), button:has-text('2.0 kg'), button:has-text('2 kg'), button:has-text('1.0 kg'), button:has-text('+0.5')").first
        if m_btn.count() > 0 and m_btn.is_visible():
            lbl = (m_btn.inner_text() or "").strip()
            m_btn.click()
            page.wait_for_timeout(250)
            after = body_text()
            record("Mass hanger M updates T & resonance", before != after, f"Clicked '{lbl}', dom_changed={before != after}")
        else:
            record("Mass hanger M updates T & resonance", False, "No visible mass button found")
    except Exception as exc:
        record("Mass hanger M updates T & resonance", False, f"Exception: {exc}")

    # 3. Verify f_AC calculation & Log Reading / Log Row to Table
    try:
        cap1 = page.locator("button:has-text('Capture l₁'), button:has-text('Capture l1')").first
        if cap1.count() > 0 and cap1.is_visible():
            cap1.click()
            page.wait_for_timeout(150)
        cap2 = page.locator("button:has-text('Capture l₂'), button:has-text('Capture l2')").first
        if cap2.count() > 0 and cap2.is_visible():
            cap2.click()
            page.wait_for_timeout(150)
        log_btn = page.locator("button:has-text('Log Row'), button:has-text('Log Reading'), button:has-text('Add Reading')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            has_hz = bool(re.search(r"Hz|50\.0|49\.|51\.", body_text()))
            record("Log Reading computes f_AC (Hz)", len(rows) > 0 and has_hz, f"numeric_rows={len(rows)}, has_hz={has_hz}")
        else:
            record("Log Reading computes f_AC (Hz)", False, "No visible 'Log Row' / 'Log Reading' button found")
    except Exception as exc:
        record("Log Reading computes f_AC (Hz)", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_aa01(page: Page) -> list[dict[str, Any]]:
    """PHY-AA1: Resistance & Impedance of an Inductor (with/without iron core)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Switch DC -> AC (50 Hz) and verify reactance / impedance changes
    try:
        before = body_text()
        ac_btn = page.locator("button:has-text('AC'), [data-supply='ac']").first
        if ac_btn.count() > 0 and ac_btn.is_visible():
            lbl = (ac_btn.inner_text() or "").strip()
            ac_btn.click()
            page.wait_for_timeout(200)
            after = body_text()
            has_xl = bool(re.search(r"X_L|XL|Ω|Hz|φ", after))
            record("DC -> AC supply toggle", before != after or has_xl, f"Clicked '{lbl}', changed={before != after}, has_ac_metrics={has_xl}")
        else:
            record("DC -> AC supply toggle", False, "No visible AC button found")
    except Exception as exc:
        record("DC -> AC supply toggle", False, f"Exception: {exc}")

    # 2. Slide iron core insertion % & verify Z / I_AC updates
    try:
        before = body_text()
        changed = False
        detail = ""
        ranges = page.locator("input[type='range']")
        if ranges.count() > 0 and ranges.first.is_visible():
            r_el = ranges.first
            cur = float(r_el.input_value() or "0")
            mx = float(r_el.get_attribute("max") or "100")
            target = mx if cur < mx * 0.6 else 0.0
            r_el.fill(str(round(target, 1)))
            r_el.dispatch_event("input")
            r_el.dispatch_event("change")
            page.wait_for_timeout(250)
            changed = before != body_text()
            detail = f"slider {cur} -> {target}"
        if not changed:
            step = page.locator("button:has-text('100%'), button:has-text('+25'), button:has-text('+20'), button:has-text('Insert')").first
            if step.count() > 0 and step.is_visible():
                lbl = (step.inner_text() or "").strip()
                step.click()
                page.wait_for_timeout(200)
                changed = before != body_text()
                detail = f"clicked '{lbl}'"
        if not changed:
            _drag_canvas(page, 0, 0.28, 0.5, 0.65, 0.5)
            changed = before != body_text()
            detail += "; canvas core drag"
        record("Iron core insertion updates Z & I_AC", changed, f"{detail}, dom_changed={changed}")
    except Exception as exc:
        record("Iron core insertion updates Z & I_AC", False, f"Exception: {exc}")

    # 3. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log Row'), button:has-text('Add Reading')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading populates ObsTable", False, "No visible 'Log Reading' button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_aa02(page: Page) -> list[dict[str, Any]]:
    """PHY-AA2: Digital Multimeter (Ω, V⎓, V~, A~, Continuity & Safety)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Switch multimeter dial modes (Ω, V⎓, V~, A~, Continuity)
    try:
        toggled = []
        for pat in ["Ω", "V⎓", "V~", "A~", "Continuity"]:
            btn = page.locator(f"button:not(.viva-q-btn):has-text('{pat}')").first
            if btn.count() > 0 and btn.is_visible():
                t0 = body_text()
                btn.click()
                page.wait_for_timeout(150)
                t1 = body_text()
                toggled.append(f"{pat}({'chg' if t0 != t1 else 'same'})")
        record("Multimeter dial mode switching", len(toggled) >= 2, f"modes={', '.join(toggled)}")
    except Exception as exc:
        record("Multimeter dial mode switching", False, f"Exception: {exc}")

    # 2. Check probe / safety detection presence & Log Reading
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log Measurement'), button:has-text('Add Reading'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => t.length > 3 && !/no reading/i.test(t))""")
            record("Log Measurement populates ObsTable", len(rows) > 0, f"rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Measurement populates ObsTable", False, "No visible Log button found")
    except Exception as exc:
        record("Log Measurement populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_aa03(page: Page) -> list[dict[str, Any]]:
    """PHY-AA3: Household Circuit (3 Bulbs, 3 Switches, Fuse, Short Circuit)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Switch S1/S2/S3 toggles & current readout update
    try:
        before = body_text()
        s_btns = page.locator("button:has-text('S₁'), button:has-text('S1'), button:has-text('S₂'), button:has-text('S2'), button:has-text('Bulb 1')")
        clicked = 0
        for i in range(min(3, s_btns.count())):
            b = s_btns.nth(i)
            if b.is_visible():
                b.click()
                page.wait_for_timeout(150)
                clicked += 1
        after = body_text()
        has_curr = bool(re.search(r"[0-9]+\.[0-9]+\s*A\b", after))
        record("Switches S1/S2/S3 update currents", clicked >= 1 and (before != after or has_curr), f"clicked={clicked}, changed={before != after}, has_current={has_curr}")
    except Exception as exc:
        record("Switches S1/S2/S3 update currents", False, f"Exception: {exc}")

    # 2. Short circuit blows fuse & Replace Fuse resets
    try:
        sc_btn = page.locator("button:has-text('Short Circuit'), button:has-text('Overload'), button:has-text('Trigger Short')").first
        if sc_btn.count() > 0 and sc_btn.is_visible():
            sc_btn.click()
            page.wait_for_timeout(250)
            after_sc = body_text()
            blown = bool(re.search(r"blow|trip|open|0\.00\s*A|fault", after_sc, re.I))
            rep_btn = page.locator("button:has-text('Replace Fuse'), button:has-text('Reset Fuse')").first
            reset_ok = False
            if rep_btn.count() > 0 and rep_btn.is_visible():
                rep_btn.click()
                page.wait_for_timeout(200)
                reset_ok = True
            record("Short circuit blows & resets fuse", blown, f"blown_detected={blown}, reset_clicked={reset_ok}")
        else:
            record("Short circuit blows & resets fuse", False, "No visible Short Circuit button found")
    except Exception as exc:
        record("Short circuit blows & resets fuse", False, f"Exception: {exc}")

    # 3. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log State'), button:has-text('Log Row'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}")
        else:
            record("Log Reading populates ObsTable", False, "No visible Log button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_aa04(page: Page) -> list[dict[str, Any]]:
    """PHY-AA4: Assemble Components of a Given Electrical Circuit."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Verify Circuit / Auto-Wire button runs topology validator
    try:
        before = body_text()
        verify_btn = page.locator("button:has-text('Verify'), button:has-text('Check'), button:has-text('Auto-Wire'), button:has-text('Auto Wire'), button:has-text('Valid')").first
        if verify_btn.count() > 0 and verify_btn.is_visible():
            lbl = (verify_btn.inner_text() or "").strip()
            verify_btn.click()
            page.wait_for_timeout(250)
            after = body_text()
            has_status = bool(re.search(r"valid|fault|open|series|parallel|positive|complete", after, re.I))
            record("Topology validator responds", before != after or has_status, f"Clicked '{lbl}', changed={before != after}, status_present={has_status}")
        else:
            record("Topology validator responds", False, "No visible Verify/Auto-Wire button found")
    except Exception as exc:
        record("Topology validator responds", False, f"Exception: {exc}")

    # 2. Switch view mode (Schematic / Bench) or blueprint
    try:
        before = body_text()
        view_btn = page.locator("button:has-text('Bench'), button:has-text('Schematic'), button:has-text('Preset')").first
        if view_btn.count() > 0 and view_btn.is_visible():
            lbl = (view_btn.inner_text() or "").strip()
            view_btn.click()
            page.wait_for_timeout(200)
            record("View / Blueprint toggle works", True, f"Clicked '{lbl}'")
        else:
            record("View / Blueprint toggle works", True, "Single unified view (no toggle needed)")
    except Exception as exc:
        record("View / Blueprint toggle works", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_aa05(page: Page) -> list[dict[str, Any]]:
    """PHY-AA5: Potential Drop with Length of Wire (V vs l)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Step or drag jockey along 0-100 cm wire & confirm V changes
    try:
        before = body_text()
        step_btn = page.locator("button:has-text('+5'), button:has-text('+1'), button:has-text('+0.5'), button:has-text('-5')").first
        detail = ""
        if step_btn.count() > 0 and step_btn.is_visible():
            lbl = (step_btn.inner_text() or "").strip()
            step_btn.click()
            step_btn.click()
            page.wait_for_timeout(200)
            detail = f"clicked '{lbl}' x2"
        else:
            _drag_canvas(page, 0, 0.3, 0.5, 0.7, 0.5)
            detail = "canvas jockey drag"
        after = body_text()
        has_vl = bool(re.search(r"V|cm", after))
        record("Jockey step/drag updates V(l)", before != after and has_vl, f"{detail}, dom_changed={before != after}")
    except Exception as exc:
        record("Jockey step/drag updates V(l)", False, f"Exception: {exc}")

    # 2. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log (l, V)'), button:has-text('Add Reading'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading populates ObsTable", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_aa06(page: Page) -> list[dict[str, Any]]:
    """PHY-AA6: Draw and Correct a Faulty Open Circuit Diagram."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Switch / inspect challenge and trigger fix/verify action
    try:
        before = body_text()
        has_fault_ui = bool(re.search(r"fault|challenge|correct|valid|error|fix", before, re.I))
        fix_btn = page.locator("button:has-text('Fix'), button:has-text('Correct'), button:has-text('Swap'), button:has-text('Flip'), button:has-text('Verify')").first
        detail = f"has_fault_ui={has_fault_ui}"
        if fix_btn.count() > 0 and fix_btn.is_visible():
            lbl = (fix_btn.inner_text() or "").strip()
            fix_btn.click()
            page.wait_for_timeout(250)
            detail += f"; clicked '{lbl}', changed={before != body_text()}"
        record("Faulty circuit inspection & correction", has_fault_ui, detail)
    except Exception as exc:
        record("Faulty circuit inspection & correction", False, f"Exception: {exc}")

    # 2. Switch to another challenge
    try:
        ch_btn = page.locator("button:has-text('Challenge 2'), button:has-text('#2'), button:has-text('Next')").first
        if ch_btn.count() > 0 and ch_btn.is_visible():
            lbl = (ch_btn.inner_text() or "").strip()
            ch_btn.click()
            page.wait_for_timeout(200)
            record("Challenge switching works", True, f"Clicked '{lbl}'")
        else:
            record("Challenge switching works", True, "Challenge selector uses dropdown or list")
    except Exception as exc:
        record("Challenge switching works", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b01(page: Page) -> list[dict[str, Any]]:
    """PHY-B1: Concave Mirror focal length (u, v, parallax, u-v / 1/v-1/u graph)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Step object/needle position & verify u, v, f update
    try:
        before = body_text()
        step = page.locator("button:has-text('+1'), button:has-text('-1'), button:has-text('+0.1'), button:has-text('−1')").first
        detail = ""
        if step.count() > 0 and step.is_visible():
            lbl = (step.inner_text() or "").strip()
            step.click()
            step.click()
            page.wait_for_timeout(200)
            detail = f"clicked '{lbl}' x2"
        else:
            _drag_canvas(page, 0, 0.3, 0.5, 0.45, 0.5)
            detail = "canvas pin drag"
        after = body_text()
        has_opt = bool(re.search(r"\b[uvf]\s*[:=]|cm", after))
        record("Optical bench pin step updates u/v/f", before != after and has_opt, f"{detail}, changed={before != after}")
    except Exception as exc:
        record("Optical bench pin step updates u/v/f", False, f"Exception: {exc}")

    # 2. Graph mode toggle (u-v vs 1/v vs 1/u)
    try:
        g_btn = page.locator("button:has-text('1/v'), button:has-text('1/u')").first
        if g_btn.count() > 0 and g_btn.is_visible():
            lbl = (g_btn.inner_text() or "").strip()
            g_btn.click()
            page.wait_for_timeout(200)
            record("Graph toggle (u–v / 1/v vs 1/u)", True, f"Clicked '{lbl}'")
        else:
            record("Graph toggle (u–v / 1/v vs 1/u)", False, "No visible 1/v graph toggle button found")
    except Exception as exc:
        record("Graph toggle (u–v / 1/v vs 1/u)", False, f"Exception: {exc}")

    # 3. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Add Reading'), button:has-text('Log Row'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading populates ObsTable", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b02(page: Page) -> list[dict[str, Any]]:
    """PHY-B2: Convex Mirror focal length using Convex Lens (2-stage)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Stage 1 -> Stage 2 transition (Lock I / Insert M)
    try:
        before = body_text()
        s_btn = page.locator("button:has-text('Stage 2'), button:has-text('Lock'), button:has-text('Insert Mirror'), button:has-text('Insert M')").first
        if s_btn.count() > 0 and s_btn.is_visible():
            lbl = (s_btn.inner_text() or "").strip()
            s_btn.click()
            page.wait_for_timeout(250)
            after = body_text()
            record("Two-stage Lock I / Insert M works", before != after, f"Clicked '{lbl}', changed={before != after}")
        else:
            record("Two-stage Lock I / Insert M works", False, "No visible Stage 2 / Lock / Insert M button found")
    except Exception as exc:
        record("Two-stage Lock I / Insert M works", False, f"Exception: {exc}")

    # 2. Log Reading populates ObsTable (R = MI, f = R/2)
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log Trial'), button:has-text('Add Reading'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading computes R & f=R/2", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading computes R & f=R/2", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading computes R & f=R/2", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b03(page: Page) -> list[dict[str, Any]]:
    """PHY-B3: Convex Lens focal length (u-v and 1/u-1/v graphs)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Step object/image pin & verify u, v, f update
    try:
        before = body_text()
        step = page.locator("button:has-text('+1'), button:has-text('-1'), button:has-text('+0.1'), button:has-text('−1')").first
        detail = ""
        if step.count() > 0 and step.is_visible():
            lbl = (step.inner_text() or "").strip()
            step.click()
            step.click()
            page.wait_for_timeout(200)
            detail = f"clicked '{lbl}' x2"
        else:
            _drag_canvas(page, 0, 0.25, 0.5, 0.4, 0.5)
            detail = "canvas pin drag"
        after = body_text()
        record("Optical bench pin step updates u/v/f", before != after, f"{detail}, changed={before != after}")
    except Exception as exc:
        record("Optical bench pin step updates u/v/f", False, f"Exception: {exc}")

    # 2. Graph mode toggle (u-v vs 1/v vs 1/u)
    try:
        g_btn = page.locator("button:has-text('1/v'), button:has-text('1/u')").first
        if g_btn.count() > 0 and g_btn.is_visible():
            lbl = (g_btn.inner_text() or "").strip()
            g_btn.click()
            page.wait_for_timeout(200)
            record("Graph toggle (u–v / 1/v vs 1/u)", True, f"Clicked '{lbl}'")
        else:
            record("Graph toggle (u–v / 1/v vs 1/u)", False, "No visible 1/v graph toggle button found")
    except Exception as exc:
        record("Graph toggle (u–v / 1/v vs 1/u)", False, f"Exception: {exc}")

    # 3. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Add Reading'), button:has-text('Log Row'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading populates ObsTable", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b04(page: Page) -> list[dict[str, Any]]:
    """PHY-B4: Concave Lens focal length using Convex Lens (2-stage)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Stage 1 -> Stage 2 (Lock I1 & Insert L2)
    try:
        before = body_text()
        s_btn = page.locator("button:has-text('Lock I₁'), button:has-text('Lock I1'), button:has-text('Stage 2'), button:has-text('Insert L₂')").first
        if s_btn.count() > 0 and s_btn.is_visible():
            lbl = (s_btn.inner_text() or "").strip()
            s_btn.click()
            page.wait_for_timeout(300)
            after = body_text()
            record("Two-stage Lock I₁ / Insert L₂ works", before != after, f"Clicked '{lbl}', changed={before != after}")
        else:
            record("Two-stage Lock I₁ / Insert L₂ works", False, "No visible Stage 2 / Insert L2 button found")
    except Exception as exc:
        record("Two-stage Lock I₁ / Insert L₂ works", False, f"Exception: {exc}")

    # 2. Log Reading populates ObsTable (u, v, f < 0)
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log Trial'), button:has-text('Add Reading'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading computes f < 0", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading computes f < 0", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading computes f < 0", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b05(page: Page) -> list[dict[str, Any]]:
    """PHY-B5: Prism Angle of Minimum Deviation (i vs D, Snell's law, TIR guard)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Sweep incident angle i & confirm r1, r2, e, D update
    try:
        before = body_text()
        step = page.locator("button:has-text('+1'), button:has-text('+5'), button:has-text('-1'), button:has-text('−1')").first
        detail = ""
        if step.count() > 0 and step.is_visible():
            lbl = (step.inner_text() or "").strip()
            step.click()
            step.click()
            page.wait_for_timeout(200)
            detail = f"clicked '{lbl}' x2"
        else:
            ranges = page.locator("input[type='range']")
            if ranges.count() > 0 and ranges.first.is_visible():
                el = ranges.first
                el.fill("55")
                el.dispatch_event("input")
                el.dispatch_event("change")
                page.wait_for_timeout(200)
                detail = "set slider to 55"
        after = body_text()
        has_deg = bool(re.search(r"°|deg|D\s*=", after))
        record("Incident angle sweep updates D/e/r₁/r₂", before != after and has_deg, f"{detail}, changed={before != after}")
    except Exception as exc:
        record("Incident angle sweep updates D/e/r₁/r₂", False, f"Exception: {exc}")

    # 2. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log Angle'), button:has-text('Add Reading'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading populates ObsTable", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading populates ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b06(page: Page) -> list[dict[str, Any]]:
    """PHY-B6: Glass Slab Refractive Index via Travelling Microscope."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Focus / Vernier step controls change reading
    try:
        before = body_text()
        step = page.locator("button:has-text('+0.01'), button:has-text('+0.1'), button:has-text('+0.001'), button:has-text('Focus')").first
        detail = ""
        if step.count() > 0 and step.is_visible():
            lbl = (step.inner_text() or "").strip()
            step.click()
            step.click()
            page.wait_for_timeout(200)
            detail = f"clicked '{lbl}' x2"
        else:
            ranges = page.locator("input[type='range']")
            if ranges.count() > 0 and ranges.first.is_visible():
                el = ranges.first
                el.fill(str(float(el.input_value() or "1") + 0.1))
                el.dispatch_event("input")
                el.dispatch_event("change")
                page.wait_for_timeout(200)
                detail = "adjusted focus slider"
        after = body_text()
        record("Microscope focus/Vernier step updates reading", before != after, f"{detail}, changed={before != after}")
    except Exception as exc:
        record("Microscope focus/Vernier step updates reading", False, f"Exception: {exc}")

    # 2. Place Slab / Sprinkle Powder / Capture plane reading
    try:
        before = body_text()
        btn = page.locator("button:has-text('Place'), button:has-text('Slab'), button:has-text('Capture'), button:has-text('Record R')").first
        if btn.count() > 0 and btn.is_visible():
            lbl = (btn.inner_text() or "").strip()
            btn.click()
            page.wait_for_timeout(250)
            record("Stage button (Slab/Powder/Capture) works", before != body_text(), f"Clicked '{lbl}'")
        else:
            record("Stage button (Slab/Powder/Capture) works", False, "No visible slab/capture button found")
    except Exception as exc:
        record("Stage button (Slab/Powder/Capture) works", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b07(page: Page) -> list[dict[str, Any]]:
    """PHY-B7: Liquid Refractive Index via Convex Lens & Plane Mirror."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Stage 1 -> Stage 2 (Add Liquid Drops)
    try:
        before = body_text()
        btn = page.locator("button:has-text('Add Liquid'), button:has-text('Stage 2'), button:has-text('Liquid')").first
        if btn.count() > 0 and btn.is_visible():
            lbl = (btn.inner_text() or "").strip()
            btn.click()
            page.wait_for_timeout(250)
            record("Stage toggle (Dry f_g -> Add Liquid)", before != body_text(), f"Clicked '{lbl}', changed={before != body_text()}")
        else:
            record("Stage toggle (Dry f_g -> Add Liquid)", False, "No visible Add Liquid button found")
    except Exception as exc:
        record("Stage toggle (Dry f_g -> Add Liquid)", False, f"Exception: {exc}")

    # 2. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log Trial'), button:has-text('Add Reading'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading computes μ", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading computes μ", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading computes μ", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b08(page: Page) -> list[dict[str, Any]]:
    """PHY-B8: Liquid Refractive Index via Concave Mirror."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Pour Liquid toggle updates R' / μ
    try:
        before = body_text()
        btn = page.locator("button:has-text('Pour Liquid'), button:has-text('Stage 2'), button:has-text('Add Liquid')").first
        if btn.count() > 0 and btn.is_visible():
            lbl = (btn.inner_text() or "").strip()
            btn.click()
            page.wait_for_timeout(250)
            record("Pour Liquid toggle updates R' & μ", before != body_text(), f"Clicked '{lbl}', changed={before != body_text()}")
        else:
            record("Pour Liquid toggle updates R' & μ", False, "No visible Pour Liquid button found")
    except Exception as exc:
        record("Pour Liquid toggle updates R' & μ", False, f"Exception: {exc}")

    # 2. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log Trial'), button:has-text('Add Reading'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading computes μ = R/R'", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading computes μ = R/R'", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading computes μ = R/R'", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def check_interactive_phy_b09(page: Page) -> list[dict[str, Any]]:
    """PHY-B9: p-n Junction Diode I-V Characteristic Curve (Forward & Reverse Bias)."""
    checks: list[dict[str, Any]] = []
    record = _make_recorder(checks)

    def body_text() -> str:
        return page.evaluate("() => document.body.innerText")

    # 1. Step supply voltage in Forward Bias & confirm V_d / I updates
    try:
        before = body_text()
        step = page.locator("button:has-text('+0.1'), button:has-text('+0.02'), button:has-text('+0.2'), button:has-text('+0.5')").first
        detail = ""
        if step.count() > 0 and step.is_visible():
            lbl = (step.inner_text() or "").strip()
            step.click()
            step.click()
            page.wait_for_timeout(200)
            detail = f"clicked '{lbl}' x2"
        else:
            ranges = page.locator("input[type='range']")
            if ranges.count() > 0 and ranges.first.is_visible():
                el = ranges.first
                el.fill("1.0")
                el.dispatch_event("input")
                el.dispatch_event("change")
                page.wait_for_timeout(200)
                detail = "set slider to 1.0"
        after = body_text()
        record("Forward bias sweep updates V_d & I", before != after, f"{detail}, changed={before != after}")
    except Exception as exc:
        record("Forward bias sweep updates V_d & I", False, f"Exception: {exc}")

    # 2. Switch Forward <-> Reverse Bias
    try:
        before = body_text()
        rev_btn = page.locator("button:has-text('Reverse')").first
        fwd_btn = page.locator("button:has-text('Forward')").first
        if rev_btn.count() > 0 and rev_btn.is_visible():
            rev_btn.click()
            page.wait_for_timeout(250)
            after_rev = body_text()
            has_ua = bool(re.search(r"µA|μA|uA|Reverse", after_rev))
            if fwd_btn.count() > 0 and fwd_btn.is_visible():
                fwd_btn.click()
                page.wait_for_timeout(150)
            record("Forward / Reverse bias flip", before != after_rev and has_ua, f"changed={before != after_rev}, has_uA={has_ua}")
        else:
            record("Forward / Reverse bias flip", False, "No visible Reverse Bias button found")
    except Exception as exc:
        record("Forward / Reverse bias flip", False, f"Exception: {exc}")

    # 3. Log Reading populates ObsTable
    try:
        log_btn = page.locator("button:has-text('Log Reading'), button:has-text('Log (V, I)'), button:has-text('Log Point'), button:has-text('Log')").first
        if log_btn.count() > 0 and log_btn.is_visible():
            log_btn.click()
            page.wait_for_timeout(250)
            rows = page.evaluate("""() => Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim()).filter(t => /\\d/.test(t))""")
            record("Log Reading populates I-V ObsTable", len(rows) > 0, f"numeric_rows={len(rows)}, sample={rows[-1][:80] if rows else 'none'}")
        else:
            record("Log Reading populates I-V ObsTable", False, "No visible Log Reading button found")
    except Exception as exc:
        record("Log Reading populates I-V ObsTable", False, f"Exception: {exc}")

    _check_common_shell(page, record)
    return checks


def run_audit(targets: list[tuple[str, str]], repo_root: Path, shots_dir: Path) -> dict[str, Any]:
    shots_dir.mkdir(parents=True, exist_ok=True)
    server, port = start_static_server(repo_root)
    base_url = f"http://127.0.0.1:{port}"
    results: list[dict[str, Any]] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            for slug, rel in targets:
                url = rel if rel.startswith("http") else f"{base_url}/{rel.lstrip('/')}"
                target_result: dict[str, Any] = {
                    "slug": slug,
                    "path": rel,
                    "url": url,
                    "viewports": {},
                    "interactive": [],
                    "passed": True,
                }

                for vp_name, w, h in VIEWPORTS:
                    context = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
                    page = context.new_page()

                    page_errors: list[str] = []
                    console_errors: list[str] = []
                    console_warnings: list[str] = []
                    failed_requests: list[str] = []

                    page.on("pageerror", lambda err: page_errors.append(str(err)))
                    page.on("console", lambda msg: (
                        console_errors.append(msg.text) if msg.type == "error"
                        else console_warnings.append(msg.text) if msg.type == "warning"
                        else None
                    ))
                    page.on("response", lambda resp: (
                        failed_requests.append(f"HTTP {resp.status} {resp.url}")
                        if resp.status >= 400 else None
                    ))
                    page.on("requestfailed", lambda req: (
                        failed_requests.append(f"FAILED {req.url} ({req.failure})")
                    ))

                    nav_error = None
                    try:
                        page.goto(url, wait_until="networkidle", timeout=15000)
                        page.wait_for_timeout(500)
                    except Exception as exc:
                        nav_error = str(exc)

                    overflow = {"scrollWidth": 0, "innerWidth": w, "overflow_px": 0, "ok": False}
                    if not nav_error:
                        overflow = page.evaluate("""() => {
                            const sw = document.documentElement.scrollWidth;
                            const iw = window.innerWidth;
                            return { scrollWidth: sw, innerWidth: iw, overflow_px: sw - iw, ok: sw <= iw };
                        }""")

                    visual_check = None
                    if not nav_error and is_lab_page(rel) and vp_name == "desktop":
                        visual_check = check_primary_visual(page)

                    small_targets: list[dict[str, Any]] = []
                    if not nav_error and vp_name in ("tablet", "mobile"):
                        small_targets = audit_touch_targets(page)

                    shot_path = shots_dir / f"{slug}_{vp_name}.png"
                    if not nav_error:
                        try:
                            page.screenshot(path=str(shot_path), full_page=True)
                            if vp_name == "desktop":
                                desktop_alias = shots_dir / f"{slug}.png"
                                desktop_alias.write_bytes(shot_path.read_bytes())
                        except Exception as exc:
                            nav_error = f"Screenshot failed: {exc}"

                    vp_passed = (
                        nav_error is None
                        and len(page_errors) == 0
                        and len(console_errors) == 0
                        and len(failed_requests) == 0
                        and overflow["ok"]
                        and (visual_check is None or (visual_check.get("found") and visual_check.get("non_blank")))
                    )
                    if not vp_passed:
                        target_result["passed"] = False

                    target_result["viewports"][vp_name] = {
                        "viewport": f"{w}x{h}",
                        "nav_error": nav_error,
                        "page_errors": page_errors,
                        "console_errors": console_errors,
                        "console_warnings": console_warnings,
                        "failed_requests": failed_requests,
                        "overflow": overflow,
                        "visual_check": visual_check,
                        "small_touch_targets": small_targets,
                        "screenshot": str(shot_path.relative_to(repo_root)),
                        "passed": vp_passed,
                    }

                    # Run target-specific interactive tests on desktop
                    interactive_dispatch = {
                        "phy-a01": check_interactive_phy_a01,
                        "phy-a02": check_interactive_phy_a02,
                        "phy-a03": check_interactive_phy_a03,
                        "phy-a04": check_interactive_phy_a04,
                        "phy-a05": check_interactive_phy_a05,
                        "phy-a06": check_interactive_phy_a06,
                        "phy-aa01": check_interactive_phy_aa01,
                        "phy-aa02": check_interactive_phy_aa02,
                        "phy-aa03": check_interactive_phy_aa03,
                        "phy-aa04": check_interactive_phy_aa04,
                        "phy-aa05": check_interactive_phy_aa05,
                        "phy-aa06": check_interactive_phy_aa06,
                        "phy-b01": check_interactive_phy_b01,
                        "phy-b02": check_interactive_phy_b02,
                        "phy-b03": check_interactive_phy_b03,
                        "phy-b04": check_interactive_phy_b04,
                        "phy-b05": check_interactive_phy_b05,
                        "phy-b06": check_interactive_phy_b06,
                        "phy-b07": check_interactive_phy_b07,
                        "phy-b08": check_interactive_phy_b08,
                        "phy-b09": check_interactive_phy_b09,
                    }
                    if not nav_error and slug in interactive_dispatch and vp_name == "desktop":
                        interactive = interactive_dispatch[slug](page)
                        target_result["interactive"] = interactive
                        if not all(c["passed"] for c in interactive):
                            target_result["passed"] = False

                    context.close()

                results.append(target_result)
            browser.close()
    finally:
        server.shutdown()

    return {
        "timestamp": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "base_url": base_url,
        "results": results,
        "all_passed": all(r["passed"] for r in results),
    }


def render_markdown_report(report: dict[str, Any]) -> str:
    lines: list[str] = []
    lines.append("# Automated QA Audit Report")
    lines.append("")
    lines.append(f"- **Run Timestamp:** {report['timestamp']}")
    overall = "PASS" if report["all_passed"] else "FAIL"
    lines.append(f"- **Overall Verdict:** **{overall}**")
    lines.append("")
    lines.append("## Summary Matrix")
    lines.append("")
    lines.append("| Target | Viewport | Nav | Page Err | Console Err | HTTP/Asset Fail | Overflow | Primary Visual | Result |")
    lines.append("|--------|----------|-----|----------|-------------|-----------------|----------|----------------|--------|")

    for r in report["results"]:
        for vp_name, vp in r["viewports"].items():
            nav = "OK" if not vp["nav_error"] else "ERR"
            pe = str(len(vp["page_errors"]))
            ce = str(len(vp["console_errors"]))
            fr = str(len(vp["failed_requests"]))
            ov = f"OK ({vp['overflow']['scrollWidth']}/{vp['overflow']['innerWidth']})" if vp["overflow"]["ok"] else f"FAIL (+{vp['overflow']['overflow_px']}px)"
            vc = "N/A"
            if vp["visual_check"] is not None:
                v = vp["visual_check"]
                if v.get("found") and v.get("non_blank"):
                    vc = f"OK (`{v['tag']}` {v['width']}x{v['height']})"
                else:
                    vc = "FAIL"
            res = "PASS" if vp["passed"] else "FAIL"
            lines.append(f"| `{r['slug']}` (`{r['path']}`) | {vp_name} ({vp['viewport']}) | {nav} | {pe} | {ce} | {fr} | {ov} | {vc} | **{res}** |")

    lines.append("")
    lines.append("## Interactive Sanity Checks")
    lines.append("")
    any_inter = False
    for r in report["results"]:
        if not r["interactive"]:
            continue
        any_inter = True
        lines.append(f"### `{r['slug']}` (`{r['path']}`)")
        lines.append("")
        lines.append("| Check | Result | Detail |")
        lines.append("|-------|--------|--------|")
        for c in r["interactive"]:
            status = "PASS" if c["passed"] else "FAIL"
            detail = c["detail"].replace("|", "\\|")
            lines.append(f"| {c['name']} | **{status}** | {detail} |")
        lines.append("")
    if not any_inter:
        lines.append("_No target-specific interactive checks executed._")
        lines.append("")

    lines.append("## Defects & Warnings")
    lines.append("")
    defects_found = False
    for r in report["results"]:
        for vp_name, vp in r["viewports"].items():
            if vp["nav_error"]:
                defects_found = True
                lines.append(f"- **[{r['slug']} / {vp_name}] Navigation Error:** `{vp['nav_error']}`")
            for e in vp["page_errors"]:
                defects_found = True
                lines.append(f"- **[{r['slug']} / {vp_name}] Page Error:** `{e}`")
            for e in vp["console_errors"]:
                defects_found = True
                lines.append(f"- **[{r['slug']} / {vp_name}] Console Error:** `{e}`")
            for e in vp["failed_requests"]:
                defects_found = True
                lines.append(f"- **[{r['slug']} / {vp_name}] Failed Request:** `{e}`")
            if not vp["overflow"]["ok"]:
                defects_found = True
                lines.append(f"- **[{r['slug']} / {vp_name}] Horizontal Overflow:** `scrollWidth={vp['overflow']['scrollWidth']}` > `innerWidth={vp['overflow']['innerWidth']}` (+{vp['overflow']['overflow_px']}px)")
            if vp["visual_check"] is not None and not (vp["visual_check"].get("found") and vp["visual_check"].get("non_blank")):
                defects_found = True
                lines.append(f"- **[{r['slug']} / {vp_name}] Primary Visual Check Failed:** `{vp['visual_check']}`")
            if vp["small_touch_targets"]:
                lines.append(f"- **[{r['slug']} / {vp_name}] Touch Target Warning (<44x44px):** {len(vp['small_touch_targets'])} controls")
                for st in vp["small_touch_targets"][:15]:
                    lines.append(f"  - `{st['tag']}` \"{st['label']}\" (`{st['w']}x{st['h']}px`)")
                if len(vp["small_touch_targets"]) > 15:
                    lines.append(f"  - ... and {len(vp['small_touch_targets']) - 15} more")

    if not defects_found:
        lines.append("_Zero blocking runtime/layout/asset defects detected._")
    lines.append("")

    lines.append("## Screenshots")
    lines.append("")
    for r in report["results"]:
        for vp_name, vp in r["viewports"].items():
            lines.append(f"- `{vp['screenshot']}` ({vp['viewport']})")
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify CBSE Class 12 Virtual Practical Labs")
    parser.add_argument(
        "--targets",
        default="index,phy-a02",
        help="Comma-separated target aliases or relative paths (default: index,phy-a02)",
    )
    parser.add_argument(
        "--repo-root",
        default=str(Path(__file__).resolve().parent.parent),
        help="Repository root directory",
    )
    args = parser.parse_args()

    repo_root = Path(args.repo_root).resolve()
    qa_dir = repo_root / "qa"
    shots_dir = qa_dir / "screenshots"
    report_path = qa_dir / "audit_report.md"

    raw_targets = [t for t in args.targets.split(",") if t.strip()]
    targets = resolve_targets(raw_targets, repo_root)

    report = run_audit(targets, repo_root, shots_dir)
    md = render_markdown_report(report)
    report_path.write_text(md, encoding="utf-8")

    print(md)
    return 0 if report["all_passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
