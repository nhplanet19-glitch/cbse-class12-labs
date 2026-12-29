# Automated QA Audit Report

- **Run Timestamp:** 2026-12-29 08:40:10 UTC
- **Overall Verdict:** **PASS**

## Summary Matrix

| Target | Viewport | Nav | Page Err | Console Err | HTTP/Asset Fail | Overflow | Primary Visual | Result |
|--------|----------|-----|----------|-------------|-----------------|----------|----------------|--------|
| `index` (`index.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | N/A | **PASS** |
| `index` (`index.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `index` (`index.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b06` (`labs/physics/phy-b06.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 762.3x341.4) | **PASS** |
| `phy-b06` (`labs/physics/phy-b06.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b06` (`labs/physics/phy-b06.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b07` (`labs/physics/phy-b07.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 758.2x387.5) | **PASS** |
| `phy-b07` (`labs/physics/phy-b07.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b07` (`labs/physics/phy-b07.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b08` (`labs/physics/phy-b08.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 758.2x387.5) | **PASS** |
| `phy-b08` (`labs/physics/phy-b08.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b08` (`labs/physics/phy-b08.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-b09` (`labs/physics/phy-b09.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 840.5x472.8) | **PASS** |
| `phy-b09` (`labs/physics/phy-b09.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-b09` (`labs/physics/phy-b09.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |

## Interactive Sanity Checks

### `phy-b06` (`labs/physics/phy-b06.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Microscope focus/Vernier step updates reading | **PASS** | clicked '+0.01' x2, changed=True |
| Stage button (Slab/Powder/Capture) works | **PASS** | Clicked 'Place Glass Slab' |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=2108, questions~=14 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-b07` (`labs/physics/phy-b07.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Stage toggle (Dry f_g -> Add Liquid) | **PASS** | Clicked '💧 Add Liquid Drops', changed=True |
| Log Reading computes μ | **PASS** | numeric_rows=1, sample=1	Water	20.00	29.90	-60.4	1.331	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1452, questions~=14 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-b08` (`labs/physics/phy-b08.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Pour Liquid toggle updates R' & μ | **PASS** | Clicked '💧 Pour Liquid', changed=True |
| Log Reading computes μ = R/R' | **PASS** | numeric_rows=1, sample=1	Water	30.00	22.80	0.8	1.316	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1682, questions~=14 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-b09` (`labs/physics/phy-b09.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Forward bias sweep updates V_d & I | **PASS** | clicked '+0.02 V' x2, changed=True |
| Forward / Reverse bias flip | **PASS** | changed=True, has_uA=True |
| Log Reading populates I-V ObsTable | **PASS** | numeric_rows=1, sample=1	FWD	0.76	22.45 mA	34	2.1	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1001, questions~=10 |
| Record Print preview | **PASS** | Clicked 'Print Record', print_calls=0, record_sections_visible=True |

## Defects & Warnings

_Zero blocking runtime/layout/asset defects detected._

## Screenshots

- `qa/screenshots/index_desktop.png` (1440x900)
- `qa/screenshots/index_tablet.png` (1200x800)
- `qa/screenshots/index_mobile.png` (390x844)
- `qa/screenshots/phy-b06_desktop.png` (1440x900)
- `qa/screenshots/phy-b06_tablet.png` (1200x800)
- `qa/screenshots/phy-b06_mobile.png` (390x844)
- `qa/screenshots/phy-b07_desktop.png` (1440x900)
- `qa/screenshots/phy-b07_tablet.png` (1200x800)
- `qa/screenshots/phy-b07_mobile.png` (390x844)
- `qa/screenshots/phy-b08_desktop.png` (1440x900)
- `qa/screenshots/phy-b08_tablet.png` (1200x800)
- `qa/screenshots/phy-b08_mobile.png` (390x844)
- `qa/screenshots/phy-b09_desktop.png` (1440x900)
- `qa/screenshots/phy-b09_tablet.png` (1200x800)
- `qa/screenshots/phy-b09_mobile.png` (390x844)
