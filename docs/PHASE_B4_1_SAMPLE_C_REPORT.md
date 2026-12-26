# Phase B4.1 — Sample C final report (effects: Gaussian Blur, Drop Shadow, Adjustments)

Date: 2026-12-05 · Branch `phase-b3-core-timeline-fidelity` · **Draft for review. Not committed. No converter or source change. B4.2 not started.**

## 1. How this report was made

- **Project:** one ToonSquid project, "B4 Sample C" (project id `6964E1E6…`), edited one step at a time and exported after each step. The project name never changed.
- **Comparison:** each step was compared with the approved step before it using `scripts/tsproj-diff.ts --match id --ignore LD --ignore lMD`. The hidden timestamps (`LD` / `lMD`) were listed separately.
- **Checks on every file:**
  - `unzip -t` passed, with 4 entries, all stored: `Videos/`, `data`, 2 `.tsanim`. No thumbnails were created in Sample C.
  - SQLite `integrity_check` returned `ok` on all 3 databases.
- **Evidence:** the read-only originals, screenshots, diffs and `notes.md` are kept in the B4.1 workspace, outside the repository. Each file is identified here by SHA-1.
- **Unchanged throughout C01–C11:**
  - the clip "Square" (`848071A8.tsanim`, sha1 `831eea68…`);
  - the drawing `0B1961F7` (frames 1–24);
  - the symbol layer's `tf` and `cl`.

## 2. Files

### Approved samples

| Step | What was done | File | SHA-1 |
|---|---|---|---|
| C00 | Baseline | C00_base.tsproj | 35d6928018db00a7a2b5ac9afb0cbe3e09fdf4c0 |
| C01 | Gaussian Blur, radius 10 | C01_blur_static.tsproj | 1f46e4f3be92ab5dc2c2e34a873a4166916bb66f |
| C02 | Blur radius keys 10 → 40 | C02_blur_keys.tsproj | fe49a21fc582ce68f43d76f8025f3c40ff08d8d5 |
| C03 | Frame-1 key easing → Cubic | C03_blur_cubic.tsproj | ee7f5621fc46a6a0ea6dbb31ed93828a159ea1ff |
| C04 | Drop Shadow, radius 5 | C04_shadow_static.tsproj | cc0dcfd3f53faa401c9939bb70c19bab4198bda2 |
| C05 | Shadow Offset X keys 20 → 60 | C05_shadow_offset_keys.tsproj | 2ea5b48d1676ede0ea5b692f7d598ef67bfbba7a |
| C06 | Shadow colour keys black → red | C06_shadow_color_keys.tsproj | e231ec0862acf6b067b4a4fab8f2128ed898b55a |
| C07 | Adjustments, Saturation −50 % (static) | C07_adjustments_static_retry2.tsproj | 58a0e4e0934ffc300c41e4912172c9ed66a22c69 |
| C08 | Brightness keys 0 → 50 % | C08_brightness_keys_retry.tsproj | 2a74fc135c35c039342aaacc511ae81a49b3edf2 |
| C09 | Hue keys 0 → 90 % | C09_adjust_hue_keys.tsproj | 686708b9825022aee2133fe702423ca2277dbfc4 |
| C10 | Contrast keys 0 → −30 % | C10_adjust_contrast_keys.tsproj | ef465263780245421a53ef85afa7015bc073f96e |
| C11 | Gaussian Blur turned off (eye) | C11_effect_disabled.tsproj | e3fa86e4c908f99809b610401470f102b26f6c4e |

### Evidence only (not approved as main samples)

The first two C07 files and the first C08 file are **evidence only**. They are not approved main samples, and no approved step was compared against them. How the C08 retry was made in the app is not known. The approved files are C07 retry 2 and C08 retry, listed above.

| File | SHA-1 | Why it was kept |
|---|---|---|
| C07_adjustments_static.tsproj | bcac74ef1b8663acc52a161bda1473c7e4f2edfa | Keyframing was on, so the value became a one-key `K["sa"]` instead of a static field |
| C07_adjustments_static_retry.tsproj | eec48b7bad88ac41385a4eab717bbc514e0e3f24 | Same state as the first C07; only `me.mO` differs |
| C08_adjustments_brightness_keys.tsproj | dba3c288d70def830d9bda9f76b5fe8e2b6edad1 | Saturation became 0 and the static `s` was removed |

There are 21 screenshot files; their SHA-1 values are in `C/notes.md`.

## 3. Verified from file

### Effect rows

1. **Each effect is its own row** in the `layers` table of the scene `.tsanim`, not a field on the symbol layer.

   | Effect | Row type |
   |---|---|
   | Gaussian Blur | 100 |
   | Drop Shadow | 101 |
   | Adjustments | 104 |

   - Every effect row holds `Id`, `Na`, `V: 3`, `LD`, and `LI`, which is the id of the symbol layer it belongs to.
2. **The symbol layer lists its effects in `Ef`**, a list of effect ids in the order they were added (C01, C04, C07).
3. **Effect rows are not in the scene's layer order** (`lO`); `lO` did not change in C01–C11.

### Values and keyframe tracks

4. **Effect keyframes live in `K` on the effect row**, with the same record shape as transform tracks in Sample A: `f`, `v`, `e`, `t`, with auto-created easing `{tp:13, iC:[1,1], oC:[0,0]}`.
5. **Choosing Cubic at Intensity 100 % turns the frame-1 easing record `e[0]` into `{tp:2}`** with `iC` and `oC` removed (C03). This is the same change as for Position in A02.
6. **Fields and tracks seen, with app ↔ file pairs** (the app value is from the screenshots; the file value is from the diffs):

   | Effect | Property | Static field | Keyframe track | Value pair |
   |---|---|---|---|---|
   | Gaussian Blur | Blur Radius | `r` | `ra` | 10px ↔ 10, 40px ↔ 40 |
   | Drop Shadow | Blur Radius | `r` | — | 5px ↔ 5 |
   | Drop Shadow | Offset X / Y | `os` [x, y] (first observed in C05: `[60, 20]`) | `os.x` | 20 / 60 px ↔ 20 / 60 |
   | Drop Shadow | Color | — | `co` (`t: 5`) | black ↔ {r0,g0,b0}; R255 G0 B0 ↔ {r:1,g:0,b:0} |
   | Drop Shadow | colour opacity (timeline row "Opacity") | — | `op` | C06 file: v [0.6, 0.6] (track appeared together with `co`); no number shown in the app |
   | Adjustments | Saturation | `s` | `sa` | −50 % ↔ −0.5 |
   | Adjustments | Brightness | — | `b` | 50 % ↔ 0.5 |
   | Adjustments | Hue | — | `h` | 90 % ↔ 0.9 |
   | Adjustments | Contrast | — | `c` | −30 % ↔ −0.3 |

7. **Turning an effect off with its eye icon writes `Vi: false` on that effect row only** (C11). The radius and keys stayed. No `Vi` field was found on the effect rows with the eye open.
8. **Values shown in the app for which no field was found in the files and rows inspected** (see the note below):
   - Drop Shadow, C04: Offset 20/20, the colour, In Global Space (on).
   - Adjustments, C07: Hue, Brightness and Contrast at 0 %.
   - Gaussian Blur and Drop Shadow: Clip to Bounds (Blur) and In Global Space (Shadow).

> **How to read "not found".** In this report, "no field", "not found" and "—" mean that the field was not found in the exported files and data rows inspected for Sample C. They do not confirm that ToonSquid has no such field.

## 4. Verified from app

- **Per-effect controls:**
  - The Effects list shows each effect with its own eye icon.
  - Effects are added with "+" and appear in the order added.
  - An "FX" button appears in the playback bar once effects exist.
- **Gaussian Blur:** Blur Radius (px) and Clip to Bounds (off).
- **Drop Shadow:**
  - Shown properties: Blur Radius, Color, Offset X, Offset Y, In Global Space.
  - Offset 20/20 was shown when the effect was added (tester's statement).
  - Colour opacity in C04: about 59 %. This is an estimate from the slider position in the screenshot; the app showed no number, and no opacity field was found in the C04 file. It is separate from the 0.6 read from the C06 file (section 3, item 6).
- **Adjustments:** Hue, Saturation, Brightness and Contrast, all shown in **%**. Hue is shown in %, not degrees.
- **Timeline rows:**
  - Blur: "Blur Radius".
  - Drop Shadow: "Offset", "Color", "Opacity".
  - Adjustments: "Saturation", "Brightness", "Hue", "Contrast".
  - The empty `sa` track has no row.
- **Easing editor:**
  - The preset list shows Linear, Quadratic, Cubic, Quartic, Quintic, Bounce, Elastic, Exponential and Sine, with more below.
  - It shows Intensity and Step.
  - There is no "Polynomial" group in this version.
- **C11:** the crossed-out eye removes the blur on the canvas; the shadow and the colour adjustments remain.

## 5. Observations (recorded, not interpreted)

- **Keyframing mode decides the storage form.** With keyframing on, a new Adjustments value became a one-key track (first C07). With it off, it became a static field `s` (C07 retry 2).
- **Static field names differ from track names:** `r` / `ra`, `os` / `os.x`, `s` / `sa`.
- **The static value is not handled the same way in every effect:**
  - Blur: after keys were added, `r` kept the frame-1 value, 10 (C02).
  - Drop Shadow: `os = [60, 20]` is the value observed in C05, after Offset X was set to 60 at frame 24 (Offset Y was 20). `os` was not found in C04. Why it holds 60 and not the frame-1 value, 20, is not known.
- **The colour track has `t: 5`.** Every other effect track has `t: 0`; Position (Sample A) has `t: 2`.
- **A colour value is `{r, g, b}` with channels from 0 to 1**, and opacity is a separate track.
- **Empty Keyframe Track:** in C08–C11, `K["sa"]` exists with `f: []`, `v: []`, `e: []`, alongside the static `s: −0.5`. It is kept as recorded and must not be dropped or ignored when the converter is analysed.
- **`me.mO`:** rose step by step (2 → 29), then fell to 2 in C11. Its meaning is not known; it is not to be read as a count of effects or keys.
- **Editor State fields** changed with selection and playhead, and were not mapped:
  - `eS.sE`, which pointed at the most recently selected effect id;
  - `eS.sCG` and `eS.sKI`, which named a track and an effect id;
  - `eS.pCS[].tM` and `eS.cF`.
- **`eS.pCS[Scene 1].lo.en` is false in this project** (true in Sample B). It is not linked to anything.

## 6. Unknown / Limitations

1. Whether a missing field means the app default. This covers `Vi`, the Drop Shadow colour, Offset before C05, In Global Space, Clip to Bounds, and the Adjustments values at 0.
2. The exact default shadow colour and opacity numbers. Two separate pieces of evidence exist: about 59 % estimated from the C04 slider, and 0.6 stored in the C06 `op` track. Neither is a static field, and that they are the same value is not confirmed.
3. Why the investigation report's earlier samples had `os` and `c` as static fields, while C04 had neither.
4. The meaning of `t` (0 / 2 / 5).
5. How the empty `sa` track came about (Undo / Delete Keyframe not confirmed), and what the app uses it for.
6. The ranges of the Adjustments sliders. Hue min/max are not shown as numbers.
7. How values were entered:
   - C10 was typed (tester).
   - C04 Offset 20/20 was app-shown.
   - Other steps were not stated.
8. **Process deviations, all kept as evidence:**
   - the first two C07 files (evidence only), made with keyframing on or from the same state;
   - the first C08 file (evidence only), in which Saturation changed;
   - C11 received before C10 was formally approved (approved afterwards).
9. **Version and environment:**
   - The ToonSquid and iPadOS versions were not recorded.
   - All screenshots come from the open project after export.
10. **Tool:** `tsproj-diff` does not report ZIP directory entries, so they were checked by hand.

## 7. Approved items

C00, C01, C02, C03, C04 (with its extra evidence), C05, C06, C07 (retry 2), C08 (retry, with the Empty Track limitation), C09, C10 and C11 are approved by the reviewer. The first two C07 files and the first C08 file are not approved; they are evidence only. Sample C is complete as planned.

## 8. Not done

- No converter or source change.
- No commit, push or merge.
- B4.2 not started.
