# Wave 0 Automated QA Audit Report

- **Run Timestamp:** 2026-12-29 07:13:42 UTC
- **Overall Verdict:** **PASS**

## Summary Matrix

| Target | Viewport | Nav | Page Err | Console Err | HTTP/Asset Fail | Overflow | Primary Visual | Result |
|--------|----------|-----|----------|-------------|-----------------|----------|----------------|--------|
| `index` (`index.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | N/A | **PASS** |
| `index` (`index.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `index` (`index.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-a01` (`labs/physics/phy-a01.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 752.8x423.5) | **PASS** |
| `phy-a01` (`labs/physics/phy-a01.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-a01` (`labs/physics/phy-a01.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-a02` (`labs/physics/phy-a02.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 770.0x433.1) | **PASS** |
| `phy-a02` (`labs/physics/phy-a02.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-a02` (`labs/physics/phy-a02.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-a03` (`labs/physics/phy-a03.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 770.0x433.1) | **PASS** |
| `phy-a03` (`labs/physics/phy-a03.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-a03` (`labs/physics/phy-a03.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-a04` (`labs/physics/phy-a04.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 729.5x410.3) | **PASS** |
| `phy-a04` (`labs/physics/phy-a04.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-a04` (`labs/physics/phy-a04.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-a05` (`labs/physics/phy-a05.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 763.4x349.9) | **PASS** |
| `phy-a05` (`labs/physics/phy-a05.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-a05` (`labs/physics/phy-a05.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-a06` (`labs/physics/phy-a06.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 777.4x372.5) | **PASS** |
| `phy-a06` (`labs/physics/phy-a06.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-a06` (`labs/physics/phy-a06.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |

## Interactive Sanity Checks

### `phy-a01` (`labs/physics/phy-a01.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Rheostat varies V & I | **PASS** | ; canvas drag moved=True, dom_changed=False; clicked rheostat step '+0.5' x2, dom_changed=True; sample V=['0.10', '4.5'], I=['0.05', '0.25'] |
| Screw gauge updates d / ρ | **PASS** | clicked '+5 div' x2, dom_changed=True |
| Log Reading populates ObsTable | **PASS** | numeric_rows=1, sample=1	Nichrome	60	1.30	0.25	5.20	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1294, questions~=10 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-a02` (`labs/physics/phy-a02.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Resistance box key toggle | **PASS** | Clicked '1 Ω IN', R: 4.0 -> 5.0 |
| Jockey drag / step movement | **PASS** | Dragged canvas (376,467)->(530,467); l: 50.0 -> 69.5 |
| Log Reading + Math check | **PASS** | rows: 1 -> 1; last_row=['1', 'Normal (R\|X)', '5', '69.5', '30.5', '2.19', '×'] \| verified X≈2.19 == 5.0*30.5/69.5 (2.194) |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text changed=True, hinglish_detected=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1657, questions~=17 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-a03` (`labs/physics/phy-a03.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Wiring mode switch (r1/r2/Series/Parallel) | **PASS** | modes=r₂(chg), Series(chg), Parallel(chg) |
| Resistance box key toggle | **PASS** | Clicked '1 Ω OUT', dom_changed=True |
| Log Reading populates ObsTable | **PASS** | data_rows=1, last=['1', 'Rₚ', 'Normal (R\|X)', '2', '50', '50.0', '2.00', '×'] |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1619, questions~=14 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-a04` (`labs/physics/phy-a04.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Key K2 toggle updates deflection | **PASS** | Clicked 'Key K₂ (Shunt): Open', dom_changed=True |
| R / S resistance plug toggle | **PASS** | Clicked '100 Ω IN', dom_changed=True |
| Log Reading computes G & k | **PASS** | numeric_rows=1, has_gk_labels=True |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=2029, questions~=16 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-a05` (`labs/physics/phy-a05.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Ammeter/Voltmeter mode & formula | **PASS** | Voltmeter clicked, changed=True; Ammeter clicked, changed_back=True, formula_present=True |
| Log Reading populates verification table | **PASS** | numeric_rows=1, sample=1	Ammeter	12.6	0.42 A	0.42 A	+0.00	0.0	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1876, questions~=16 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-a06` (`labs/physics/phy-a06.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Setup toggle (Electromagnet / Horseshoe) | **PASS** | dom_changed=True |
| Mass hanger M updates T & resonance | **PASS** | Clicked '1.0 kg', dom_changed=True |
| Log Reading computes f_AC (Hz) | **PASS** | numeric_rows=1, has_hz=True |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1237, questions~=14 |
| Record Print preview | **PASS** | Clicked 'Print Record', print_calls=0, record_sections_visible=True |

## Defects & Warnings

_Zero blocking runtime/layout/asset defects detected._

## Screenshots

- `qa/screenshots/index_desktop.png` (1440x900)
- `qa/screenshots/index_tablet.png` (1200x800)
- `qa/screenshots/index_mobile.png` (390x844)
- `qa/screenshots/phy-a01_desktop.png` (1440x900)
- `qa/screenshots/phy-a01_tablet.png` (1200x800)
- `qa/screenshots/phy-a01_mobile.png` (390x844)
- `qa/screenshots/phy-a02_desktop.png` (1440x900)
- `qa/screenshots/phy-a02_tablet.png` (1200x800)
- `qa/screenshots/phy-a02_mobile.png` (390x844)
- `qa/screenshots/phy-a03_desktop.png` (1440x900)
- `qa/screenshots/phy-a03_tablet.png` (1200x800)
- `qa/screenshots/phy-a03_mobile.png` (390x844)
- `qa/screenshots/phy-a04_desktop.png` (1440x900)
- `qa/screenshots/phy-a04_tablet.png` (1200x800)
- `qa/screenshots/phy-a04_mobile.png` (390x844)
- `qa/screenshots/phy-a05_desktop.png` (1440x900)
- `qa/screenshots/phy-a05_tablet.png` (1200x800)
- `qa/screenshots/phy-a05_mobile.png` (390x844)
- `qa/screenshots/phy-a06_desktop.png` (1440x900)
- `qa/screenshots/phy-a06_tablet.png` (1200x800)
- `qa/screenshots/phy-a06_mobile.png` (390x844)
