# Automated QA Audit Report

- **Run Timestamp:** 2026-12-29 07:50:56 UTC
- **Overall Verdict:** **PASS**

## Summary Matrix

| Target | Viewport | Nav | Page Err | Console Err | HTTP/Asset Fail | Overflow | Primary Visual | Result |
|--------|----------|-----|----------|-------------|-----------------|----------|----------------|--------|
| `index` (`index.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | N/A | **PASS** |
| `index` (`index.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `index` (`index.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-aa01` (`labs/physics/phy-aa01.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 757.0x425.8) | **PASS** |
| `phy-aa01` (`labs/physics/phy-aa01.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-aa01` (`labs/physics/phy-aa01.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-aa02` (`labs/physics/phy-aa02.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 762.3x372.7) | **PASS** |
| `phy-aa02` (`labs/physics/phy-aa02.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-aa02` (`labs/physics/phy-aa02.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-aa03` (`labs/physics/phy-aa03.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 763.4x397.6) | **PASS** |
| `phy-aa03` (`labs/physics/phy-aa03.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-aa03` (`labs/physics/phy-aa03.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-aa04` (`labs/physics/phy-aa04.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 777.4x421.1) | **PASS** |
| `phy-aa04` (`labs/physics/phy-aa04.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-aa04` (`labs/physics/phy-aa04.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-aa05` (`labs/physics/phy-aa05.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`canvas` 757.0x425.8) | **PASS** |
| `phy-aa05` (`labs/physics/phy-aa05.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-aa05` (`labs/physics/phy-aa05.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |
| `phy-aa06` (`labs/physics/phy-aa06.html`) | desktop (1440x900) | OK | 0 | 0 | 0 | OK (1440/1440) | OK (`svg` 357.7x202.4) | **PASS** |
| `phy-aa06` (`labs/physics/phy-aa06.html`) | tablet (1200x800) | OK | 0 | 0 | 0 | OK (1200/1200) | N/A | **PASS** |
| `phy-aa06` (`labs/physics/phy-aa06.html`) | mobile (390x844) | OK | 0 | 0 | 0 | OK (390/390) | N/A | **PASS** |

## Interactive Sanity Checks

### `phy-aa01` (`labs/physics/phy-aa01.html`)

| Check | Result | Detail |
|-------|--------|--------|
| DC -> AC supply toggle | **PASS** | Clicked 'AC Supply
50/60 Hz (Measure Z)', changed=False, has_ac_metrics=True |
| Iron core insertion updates Z & I_AC | **PASS** | clicked '+20%', dom_changed=True |
| Log Reading populates ObsTable | **PASS** | numeric_rows=1, sample=1	AC 50Hz	20	12.00	0.68	17.54	12.79	46.8	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1710, questions~=16 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-aa02` (`labs/physics/phy-aa02.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Multimeter dial mode switching | **PASS** | modes=Ω(same), V⎓(chg), V~(chg), A~(chg) |
| Log Measurement populates ObsTable | **PASS** | rows=1, sample=1	ACA	220 Ω Resistor	Parallel	JACK!	DANGER	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1156, questions~=12 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-aa03` (`labs/physics/phy-aa03.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Switches S1/S2/S3 update currents | **PASS** | clicked=2, changed=True, has_current=True |
| Short circuit blows & resets fuse | **PASS** | blown_detected=True, reset_clicked=True |
| Log Reading populates ObsTable | **PASS** | numeric_rows=1 |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1018, questions~=12 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-aa04` (`labs/physics/phy-aa04.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Topology validator responds | **PASS** | Clicked 'Verify Circuit', changed=True, status_present=True |
| View / Blueprint toggle works | **PASS** | Clicked 'Wooden Bench' |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1084, questions~=12 |
| Record Print preview | **PASS** | Clicked 'Print Record', print_calls=0, record_sections_visible=True |

### `phy-aa05` (`labs/physics/phy-aa05.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Jockey step/drag updates V(l) | **PASS** | clicked '+1' x2, dom_changed=True |
| Log Reading populates ObsTable | **PASS** | numeric_rows=1, sample=1			0.250	0.0100	× |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1636, questions~=10 |
| Record Print preview | **PASS** | Clicked 'Record', print_calls=0, record_sections_visible=True |

### `phy-aa06` (`labs/physics/phy-aa06.html`)

| Check | Result | Detail |
|-------|--------|--------|
| Faulty circuit inspection & correction | **PASS** | has_fault_ui=True; clicked 'Series ✕ (Fix)', changed=True |
| Challenge switching works | **PASS** | Challenge selector uses dropdown or list |
| Guided / Exam mode toggle | **PASS** | Clicked 'Exam', mode: 'guided' -> 'exam', text_changed=True |
| Hinglish / English toggle | **PASS** | Clicked 'Hinglish', text_changed=True |
| Viva Drawer open | **PASS** | Drawer visible=True, content_len=1072, questions~=12 |
| Record Print preview | **PASS** | Clicked 'Print Record', print_calls=0, record_sections_visible=True |

## Defects & Warnings

_Zero blocking runtime/layout/asset defects detected._

## Screenshots

- `qa/screenshots/index_desktop.png` (1440x900)
- `qa/screenshots/index_tablet.png` (1200x800)
- `qa/screenshots/index_mobile.png` (390x844)
- `qa/screenshots/phy-aa01_desktop.png` (1440x900)
- `qa/screenshots/phy-aa01_tablet.png` (1200x800)
- `qa/screenshots/phy-aa01_mobile.png` (390x844)
- `qa/screenshots/phy-aa02_desktop.png` (1440x900)
- `qa/screenshots/phy-aa02_tablet.png` (1200x800)
- `qa/screenshots/phy-aa02_mobile.png` (390x844)
- `qa/screenshots/phy-aa03_desktop.png` (1440x900)
- `qa/screenshots/phy-aa03_tablet.png` (1200x800)
- `qa/screenshots/phy-aa03_mobile.png` (390x844)
- `qa/screenshots/phy-aa04_desktop.png` (1440x900)
- `qa/screenshots/phy-aa04_tablet.png` (1200x800)
- `qa/screenshots/phy-aa04_mobile.png` (390x844)
- `qa/screenshots/phy-aa05_desktop.png` (1440x900)
- `qa/screenshots/phy-aa05_tablet.png` (1200x800)
- `qa/screenshots/phy-aa05_mobile.png` (390x844)
- `qa/screenshots/phy-aa06_desktop.png` (1440x900)
- `qa/screenshots/phy-aa06_tablet.png` (1200x800)
- `qa/screenshots/phy-aa06_mobile.png` (390x844)
