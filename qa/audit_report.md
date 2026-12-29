# Automated QA Audit Report

- **Run Timestamp:** 2026-12-29 08:22:40 UTC
- **Overall Verdict:** **PASS**

## Summary Matrix

| Target | Viewport | Nav | Page Err | Console Err | HTTP/Asset Fail | Overflow | Primary Visual | Result |
|--------|----------|-----|----------|-------------|-----------------|----------|----------------|--------|
| `index` (`index.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | N/A | **PASS** |
| `index` (`index.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `index` (`index.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b01` (`labs/physics/phy-b01.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 762.3x317.6) | **PASS** |
| `phy-b01` (`labs/physics/phy-b01.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b01` (`labs/physics/phy-b01.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b02` (`labs/physics/phy-b02.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 771.1x353.4) | **PASS** |
| `phy-b02` (`labs/physics/phy-b02.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b02` (`labs/physics/phy-b02.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b03` (`labs/physics/phy-b03.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 762.3x317.6) | **PASS** |
| `phy-b03` (`labs/physics/phy-b03.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b03` (`labs/physics/phy-b03.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b04` (`labs/physics/phy-b04.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 771.1x353.4) | **PASS** |
| `phy-b04` (`labs/physics/phy-b04.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b04` (`labs/physics/phy-b04.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b05` (`labs/physics/phy-b05.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 777.4x404.9) | **PASS** |
| `phy-b05` (`labs/physics/phy-b05.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b05` (`labs/physics/phy-b05.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |

## Interactive Sanity Checks

### `phy-b01` (`labs/physics/phy-b01.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Optical bench pin step updates u/v/f | **PASS** | clicked '−1' x2, changed=True |
| Graph toggle (u–v / 1/v vs 1/u) | **PASS** | Clicked '1/v vs 1/u' |
| Log Reading populates ObsTable | **PASS** | numeric_rows=1, sample=1	43.0	80.0	53.8	-37.0	-26.2	-0.027	-0.038	-15.34	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1739, questions~=16 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-b02` (`labs/physics/phy-b02.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Two-stage Lock I / Insert M works | **PASS** | Clicked 'Stage 2: Insert M', changed=True |
| Log Reading computes R & f=R/2 | **PASS** | numeric_rows=1, sample=1	12.0	42.0	72.0	48.0	24.00	+12.00	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1105, questions~=12 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-b03` (`labs/physics/phy-b03.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Optical bench pin step updates u/v/f | **PASS** | clicked '−1' x2, changed=True |
| Graph toggle (u–v / 1/v vs 1/u) | **PASS** | Clicked '1/v vs 1/u' |
| Log Reading populates ObsTable | **PASS** | numeric_rows=1, sample=1	13.0	50.0	76.3	-37.0	26.3	-0.027	0.038	15.37	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1786, questions~=16 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-b04` (`labs/physics/phy-b04.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Two-stage Lock I₁ / Insert L₂ works | **PASS** | Clicked 'Stage 2: Insert L₂', changed=True |
| Log Reading computes f < 0 | **PASS** | numeric_rows=1, sample=1	62.0	72.5	84.1	+10.5	+22.1	-20.00	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=992, questions~=12 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-b05` (`labs/physics/phy-b05.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Incident angle sweep updates D/e/r₁/r₂ | **PASS** | clicked '−1°' x2, changed=True |
| Log Reading populates ObsTable | **PASS** | numeric_rows=1, sample=1	43.0	27.0	33.0	54.7	37.7	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1005, questions~=10 |
| Record Print preview | **PASS** | Clicked 'Print Record', print_calls=0, record_sections_visible=True |

## Defects & Warnings

_Zero blocking runtime/layout/asset defects detected._

## Screenshots

- `qa/screenshots/index_desktop.png` (1440x900)
- `qa/screenshots/index_tablet.png` (1200x800)
- `qa/screenshots/index_mobile.png` (390x844)
- `qa/screenshots/phy-b01_desktop.png` (1440x900)
- `qa/screenshots/phy-b01_tablet.png` (1200x800)
- `qa/screenshots/phy-b01_mobile.png` (390x844)
- `qa/screenshots/phy-b02_desktop.png` (1440x900)
- `qa/screenshots/phy-b02_tablet.png` (1200x800)
- `qa/screenshots/phy-b02_mobile.png` (390x844)
- `qa/screenshots/phy-b03_desktop.png` (1440x900)
- `qa/screenshots/phy-b03_tablet.png` (1200x800)
- `qa/screenshots/phy-b03_mobile.png` (390x844)
- `qa/screenshots/phy-b04_desktop.png` (1440x900)
- `qa/screenshots/phy-b04_tablet.png` (1200x800)
- `qa/screenshots/phy-b04_mobile.png` (390x844)
- `qa/screenshots/phy-b05_desktop.png` (1440x900)
- `qa/screenshots/phy-b05_tablet.png` (1200x800)
- `qa/screenshots/phy-b05_mobile.png` (390x844)
