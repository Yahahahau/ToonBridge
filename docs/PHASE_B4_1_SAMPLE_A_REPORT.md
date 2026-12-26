# Phase B4.1 — Sample A final review (keyframe tracks and easing)

> ## RECONSTRUCTED / RECOVERED COPY — this is not the original file
>
> - **What was lost:** the original report was committed locally as `4f1736d` on 2026-12-05 and never pushed. The commit was lost when the workspace was replaced. `A/notes.md` and the original diff outputs were lost with it.
> - **What this is:** the text below (sections 1–8) was recovered from the project chat on 2026-12-26. It cannot be compared byte for byte with the lost file.
> - **What was checked again:** the file values, against the 22 original `.tsproj` files, whose SHA-1 values all match. See section 9 for what was re-verified, what comes only from the chat, and two corrections.
> - Sections 1–8 are kept as recovered, including the two statements that section 9 corrects. They are marked **[see R1]** and **[see R2]**.

Date of the original: 2026-12-05 · Recovered: 2026-12-26 · Branch `phase-b3-core-timeline-fidelity` · **Investigation only. No converter or source change. B4.2 not started.**

This report closes Sample A of B4.1. It uses only these sources:

- `docs/B4_SAMPLE_INSTRUCTIONS.md` (sample plan)
- `docs/PHASE_B4_NATIVE_FEATURE_INVESTIGATION.md` (open questions)
- the B4.1 working notes (`notes.md`) and the `tsproj-diff` output for every step
- the `.tsproj` files exported from ToonSquid on the iPad and the tester's screenshots

Every statement below is labelled with the kind of evidence behind it:

- **File**: the value in the exported `.tsproj`
- **App**: what the ToonSquid screen showed (screenshot or the tester's words)
- **Not known**: no evidence yet

## 1. Evidence and method

- One ToonSquid project (id `1FF18A20…`) was edited one step at a time and exported after each step. The project was first named "01_position_linear"; it was renamed "A09_pos_middle" by mistake in A09 and kept that name from then on.
  - A00 was a separate project (different ids), so A01 is compared with A00 by name (`--match name`).
  - Every later step is compared with the step before it using `--match id --ignore LD --ignore lMD`.
- Each step was checked as follows:
  - SHA-1 of the export;
  - ids unchanged;
  - the diff split into Animation Data / Editor State / Generated Assets;
  - the hidden timestamps `LD` / `lMD` listed separately;
  - `unzip -t` and a ZIP entry list (`tsproj-diff` skips directory entries, see `TSPROJ_DIFF.md`);
  - SQLite `integrity_check` on `data` and on both `.tsanim` files.
- Every export passed the ZIP test (all entries stored) and the SQLite integrity check. No step changed the ZIP entry list after A05.
- The evidence files live in the B4.1 workspace, outside this repository: the read-only originals, screenshots, diffs and `notes.md`. They are identified here by SHA-1.

### Files

| Step | File | SHA-1 | Status |
|---|---|---|---|
| A00 | A00_base.tsproj | de9f85baf59dc306eb6618ba6b6177e0b8164741 | main (separate project) |
| A01 | A01_pos_linear.tsproj | e414a905db0016b01a04db6c6021aaddaae11b6f | main |
| A02 | A02_ease_cubic.tsproj | 1e6c93114be9e8ac2fed987cce1a4151dba13aa1 | main |
| A03 | A03_ease_cubic_int.tsproj | 25bc15c29cd8e3f447695889223ba937b65bdaec | main |
| A04 | A04_ease_sine.tsproj | b69055764d783d2a4d4891320a242710a3109322 | main |
| A05 | A05_ease_hold.tsproj | b330184b8c9a53df5af95da84e17ce179d5d7279 | main |
| A06 | A06_custom_inout.tsproj | 7c70c582cc18bc0113c061fa1d68dfa531589857 | main |
| A07 | A07_custom_drag.tsproj | 2ca03f6c3f1b3e64d2989afb4eff49793c638514 | main (one handle moved) |
| A07b | A07b_upload.tsproj | 9091758c4ceb81de7a2d8e335b24362ab031b666 | main (both handles moved) |
| A08 | A08_ease_linear.tsproj | d23c4a1086d61b717113e0fb0af78914f5fabce7 | main |
| A09 | A09_pos_middle.tsproj | 2ae8c80529295dd42865813b881060058865c476 | main (project renamed by mistake) |
| A10 | A10_rotation.tsproj | 4b6e4a1ec1de7cf5adeaa5971302279b41df8549 | main (value not the planned 90) |
| A10b | A10b_rotation90.tsproj | 6086c5944a77ea00918b76ac7f816bb48288089d | main (90°) |
| A11 | A11_rotation_720.tsproj | d69921108eb42dc394934d21aeb1fbb777d9e35c | main |
| A12 | A12_scale_upload.tsproj | c3af11dd24c3215e7bf260ecefb5995688638a02 | evidence only (Position set instead of Scale) |
| A12 | A12_scale.tsproj | 335b718d0d52335bf5aa5cf06c1827e75284a036 | evidence only (Position at frame 24 shifted) |
| A12 | A12_scale_fixed.tsproj | 85f0dc3935f5bc0e905182a8511d1c046fe83f27 | **main** |
| A13 | A13_scale_xy.tsproj | b3dab1b6baa736f171e4b1f575add34cc68fe909 | evidence only (drawing end 24 → 25) |
| A13 | A13_scale_xy_redo.tsproj | 80c60d91acf728c41616d2871e5ef7aa96543c40 | **main** |
| A14 | A14_opacity.tsproj | fbf3718bde060e85b15d1283a3742517180b21a6 | main |
| A15 | A15_key_moved.tsproj | 11ddd7de3e2d7cbd055a78a63db2235fdd1eb859 | main |
| A16 | A16_layer_moved_attempt.tsproj | 6a0dea36daed0db9eb3703aafab83c34b50bb649 | **not accepted**, evidence only (section 6) |

## 2. Verified Findings

Each finding below is backed by the file **and** by the app.

### Where keyframes are stored

1. **Keyframe tracks are stored on the symbol layer.**
   - They live in the layer row (type 4) as `data.K`, a list of `[name, record, name, record, …]`.
   - Track names seen in Sample A: `pos`, `rot`, `sX`, `sY`, `op`. Each appeared when the matching property got its first key in the app:
     - A01: Position
     - A10: Rotation
     - A12: Scale
     - A14: Opacity
2. **A track record has the arrays `f`, `v`, `e` and the number `t`.**
   - `f`, `v` and `e` had the same length in every export.
   - A key added in the app adds one entry to each of the three arrays (A09: 2 → 3 Position keys; app shows keys at 1, 12, 24).
3. **The first key at a later frame also creates a key at frame 1.**
   - File: the new track starts with `f [0, 23]`, and its `f 0` value is the value the property had before.
   - App: the timeline shows keys at frames 1 and 24.
   - Seen in A10 (rot), A12 (sX, sY) and A14 (op).

### `f`

4. **For this drawing, `f` = app frame − 1.**
   - The drawing starts at frame 1 in every main file.
   - Evidence:
     - A01: frame 24 ↔ `f 23`
     - A09: frame 12 ↔ `f 11`
     - A15: the key moved to frame 20 ↔ `f 19`
   - Whether `f` counts from the drawing start or from the scene start is **not** established (Open Questions).

### `v` and units

5. **Position `v` holds `{p: [x, y]}`, the same numbers as the Inspector X / Y.**
   - A12 (first upload): Inspector X 2, Y 2 ↔ `p [2, 2]`.
   - A12_scale_fixed: typed 1447.1 / 540 ↔ `p [1447.1, 540]`.
6. **Rotation `v` is in radians.**
   - A10b: app 90° ↔ `1.5707963` (π/2).
   - A11: app 720° ↔ `12.56637` (4π). The value is not wrapped back into 0–360°.
7. **Scale X and Scale Y are two separate tracks, `sX` and `sY`.**
   - The values are the same numbers as the Inspector: 2 ↔ `2`, 0.5 ↔ `0.5`.
   - A13 changed only `sY`.
   - The timeline shows a single "Scale" row for both.
8. **Opacity `v` is a fraction from 0 to 1.** A14: app 100 % → 0 % ↔ `v [1, 0]`.

### Easing on the frame-1 key (`e[0]`)

9. **Easing set on the frame-1 key is stored in `e[0]`, and `e[1]` stayed the same.**

   | App selection | `e[0]` | Sample |
   |---|---|---|
   | Linear preset | `{tp: 0}` | A08 |
   | Polynomial → Cubic, Intensity 100 % **[see R2]** | `{tp: 2}` | A02 |
   | Cubic, Intensity 50 % | `{tp: 2, it: 0.5}` | A03 |
   | Sine | `{tp: 8}` (Intensity not shown, `it` removed) | A04 |
   | Hold | `{tp: 11}` | A05 |
   | Custom | `{tp: 13, iC: [x, y], oC: [x, y]}` | A06, A07, A07b |

   - Choosing a preset replaces the whole record: fields of the previous preset are removed.
10. **Keys the app creates by itself are stored as `{tp: 13, iC: [1, 1], oC: [0, 0]}`.**
    - The app labels such a key **Custom**, with a straight-line graph and its handles at the corners. This was the read-only check of A01's frame-24 key.
    - It is **not** stored like the Linear preset (`{tp: 0}`, A08).

### Editing an existing key

11. **Moving a key changes only its `f`.** A15: `K[pos].f[2]` 23 → 19. The key's `v`, `e` and `t`, the other tracks, and the drawing range stayed the same.
12. **Changing one value changes only that entry.**
    - A11: only `K[rot].v[1]`
    - A13 (redo): only `K[sY].v[1]`
    - A12_scale_fixed: added `sX` and `sY`; `K[pos].v[2]` changed only because Position was typed back by hand (see below)

## 3. Observations (recorded, not interpreted)

### Keyframe data

- **`t`:** `pos` has `t: 2`; `rot`, `sX`, `sY` and `op` have `t: 0`. It never changed during Sample A.
- **`md`:** never seen in Sample A. The investigation report lists it from an earlier sample.
- **`iC` / `oC`:**
  - In A06 the numbers match the two handle positions visible on the graph.
  - Which stored field belongs to which on-screen handle is not proven.
  - A07 changed one handle number; A07b changed all four.
- **New middle key (A09):** its stored X 900.77405 equals the linear value between the two existing keys at `f 11`. The tester's Y (440, planned 300) came in by a method not recorded.
- **A10 rotation:** stored `-0.8369653`. The value the app showed is not confirmed.

### Order and repeated values

- **Track order** inside `K` and **key order** inside JSON objects change from save to save. For example, A11 lists `rot` before `pos`. `tsproj-diff` compares tracks by name, so this does not appear as a difference.
- **A12_scale_fixed Position X:** 1447.0731 → 1447.1. This is a real change in that file: the original value has more decimals than the Inspector shows, and the value was typed back.

### Rejected uploads (kept as evidence)

- **A12 (second upload):** Position at frame 24 became (1483.1428, 551.25714) when Scale was set. The cause is not known.
- **A13 (first upload):** the drawing `e` changed 24 → 25, and the drawing bar looked longer. The cause is not known; the redo has `e` 24 again.

### Editor State (meanings not known)

| Field | What happened |
|---|---|
| `eS.cF` | followed the playhead frame visible in the screenshots |
| `eS.pCS[clip].tM` | 0 ↔ 1 several times. In A13 redo (`tM` 0) the screenshot shows no property rows and the bar "Add Drawing / Duplicate / Extend"; in A14 (`tM` 1) it shows property rows and "Add Keyframe / Delete Keyframe". Not mapped |
| `eS.pCS[clip].sFW` | changed in A01 and A02 |
| `eS.pCS[clip].lo.en` | false → true between A06 and A07. **Not** inferred to be a Loop button |
| `eS.sCG`, `eS.sKI` | contain a layer id and a track name (`pos` / `rot`) and sometimes an index list. They were added, changed or removed in many steps. Not mapped |
| `me.mO` | increased in most steps (1 → 27 overall), decreased once (A00 → A01, a separate project). Not mapped |
| `me.oD` | a timestamp that changed in most exports but not in A10b, A14, A15 and the first A12 upload **[see R1]**. In A13 redo it equals the first A13 upload. Not mapped |
| `me.na` | the project name; renamed once by mistake (A09) |

### Generated Assets

- `Thumbnails/<Scene 1 clip id>.png` first appeared in A04: 5722 bytes, SHA-1 e32b8927…
- `Thumbnails/<Square clip id>.png` first appeared in A05: 6351 bytes, SHA-1 e2f22729…
- Neither changed afterwards. No SQLite text reference to the Scene 1 thumbnail was found (checked in A04); the Square thumbnail was not checked for references.
- Whether ToonSquid needs them is not known. They are kept, not ignored.
- `<proj>/Videos/` (a directory entry) is present in every file.

### Interface

- The app's preset list also shows Quadratic, Quartic, Quintic, Bounce, Elastic, Exponential, Circular, Back and **Loop**.
- The Custom editor shows Allow Overshoot, the Linear / Ease In / Ease In Out / Ease Out buttons, and Step.
- None of these was tested beyond what is listed above.
- The Symbol panel shows Clip, Loop Mode (Normal), Use own Frame Rate (on) and Muted (off). None of these is mapped to a field yet.

## 4. Open Questions

1. **Origin of `f`:** does it count from the drawing start or from the scene start? A16 was meant to answer this and did not (section 6).
2. **Meaning of `t`:** 2 for `pos`, 0 for the others.
3. **Other easing codes:** the `tp` of Quadratic, Quartic, Quintic, Bounce, Elastic, Exponential, Circular, Back and Loop; whether `it` exists for other presets; and how `md` relates to Sample A.
4. **`iC` / `oC`:**
   - which handle each field holds;
   - their coordinate range when Allow Overshoot is on;
   - how Step and the Ease In / Ease Out buttons are stored.
5. **Which key's `e` an easing span uses:** `e[i]` on the key at the start of the span, or something else. Only `e[0]` was edited. The app's Easing Curve panel at the frame-24 key showed a Custom curve consistent with `e[1]`, but the panel does not say which span it describes.
6. **What `tM`, `sCG`, `sKI`, `sFW`, `lo.en` (in `eS.pCS`), `mO` and `oD` mean**, and whether a converter must write any of them.
7. **What caused the rejected-upload changes:**
   - the Position shift in the second A12 upload;
   - the drawing end change in the first A13 upload;
   - the A16 split.
8. **"Expand Property Group":** whether the app has this control, and whether Scale can be locked to keep X and Y together. The tester did not find it in A13.
9. **Thumbnails:** whether they are needed, and when the app creates them.
10. **Track order:** whether the order of tracks in `K` matters to the app.
11. **Device details:** the ToonSquid and iPadOS versions used for Sample A were not recorded.

## 5. Per-sample summary

| Sample | Confirmed from the file | Confirmed from the app | Not known | Limitations |
|---|---|---|---|---|
| A00 | no `K` on the symbol layer; `tf.p [400, 540]` | — | — | separate project from A01 |
| A01 | `K[pos]` `f [0, 23]`, `v [400,540] → [1447.0731,540]`, both `e {tp13, iC[1,1], oC[0,0]}`, `t 2` | frame-24 key shows as Custom (later read-only check) | how A01 was made; X typed or dragged (planned 1500) | new ids, compared by name |
| A02 | `e[0] {tp: 2}` | Cubic, Intensity 100 %, Step 1 | — | — |
| A03 | `e[0].it 0.5` | Intensity 50 % | — | — |
| A04 | `e[0] {tp: 8}` | Sine, no Intensity | whether the tester left the project between steps | first thumbnail appears |
| A05 | `e[0] {tp: 11}` | Hold, step-shaped graph | — | second thumbnail appears |
| A06 | `e[0] {tp: 13, iC [0.33333334, 1], oC [1, 0]}` | Custom; handle positions match the numbers | which handle is which | highlighted button not visible |
| A07 | `e[0].iC[0]` 0.33333334 → 0 | Custom graph screenshot | cause of `lo.en` false → true | only one handle moved |
| A07b | `iC` and `oC` all four numbers changed | — | actions | no screenshot |
| A08 | `e[0] {tp: 0}` | Linear | — | differs from A01's auto keys |
| A09 | third Position key `f 11`, `v [900.77405, 440]` | keys at 1, 12, 24 | how Y 440 was entered | project renamed (editor state) |
| A10 | `K[rot]` added, `v [0, -0.8369653]` | Rotation keys at 1 and 24 | value the app showed | not the planned 90 |
| A10b | `rot v[1] 1.5707963` | 90° (tester) | entry method | no screenshot |
| A11 | `rot v[1] 12.56637` | 720° | entry method | — |
| A12 | `sX`, `sY` added, `v [1, 2]` | Scale X 2, Scale Y 2; one Scale row | how Scale and Position were entered | third upload is main; Position X 1447.0731 → 1447.1 |
| A13 | `sY v[1]` 2 → 0.5 | Scale Y 0.5 | entry method; Expand Property Group not found | redo is main; screenshot at frame 23 |
| A14 | `K[op]` added, `v [1, 0]` | Opacity 0 %, keys at 1 and 24 | entry method | — |
| A15 | `pos f[2]` 23 → 19 | key at frame 20, others at 24 | how the key was moved | — |

## 6. A16 — not accepted

- **Status:** A16 is **not accepted** as a sample. `A16_layer_moved_attempt.tsproj` (SHA-1 `6a0dea36…`) is kept read-only as separate evidence and is not deleted.
- **What the plan asked for:** move the whole drawing of the symbol layer so that it starts at frame 5.
- **What the file shows instead:** the drawing was **not** moved as a whole.

  | Item | A15 | A16 attempt |
  |---|---|---|
  | Drawing `CAC640D8` | `s 1`, `e 24` | `s 1`, `e 15` |
  | New drawing `26A4C6C9` | — | `s 16`, `e 24`, own layer `BBE784F5` |
  | Square timeline layer `dr` | `[CAC640D8]` | `[CAC640D8, 26A4C6C9]` |
  | Layer `FB52A524` `K[pos].f` | `[0, 11, 19]` | `[0, 14, 19]` |

  - The new layer `BBE784F5` carries its own copies of all five tracks, and their first values are values between the original keys.
- **What the tester did:** not known.
- **Rule:** A16 data is **not** used to conclude anything about `f`. The origin of `f` stays Open Question 1.

## 7. Audit of the existing documents (findings only; nothing changed)

### Field by field

| Field | What the documents say | Status |
|---|---|---|
| `K` and property tracks | investigation report lists `pos`, `sX`, `sY`, `rot`, `op`, `ti` from earlier samples | consistent; `ti` not seen in Sample A |
| `f` | "whether `f` is relative to the drawing start" is listed as open | consistent; still open |
| `v` | units listed as open | rotation in radians, opacity 0–1, Position equal to the Inspector numbers are now verified (section 2) |
| `e`, `tp` | "1 and 13 have been seen" | outdated: Sample A adds 0, 2, 8, 11. Code 1 has not been seen in Sample A |
| `it` | not mentioned | new: Cubic Intensity (A03) |
| `iC` / `oC` | "meaning and scale" open | still open as to which handle is which |
| `t` | listed as a question | still open |
| `eS.pCS[].tM`, `eS.sKI`, `me.mO`, `me.oD` | instructions list `mO`, `oD` as "counters or selection", explicitly not hidden | no document assigns a meaning; keep as open |
| Drawing and layer ids | ids are used only for pairing rows | no meaning claimed |
| B3.5 "Time is 1-based from the drawing start" | about the symbol Time property, device-verified | must not be read as evidence for `K.f` |

### Statements in `B4_SAMPLE_INSTRUCTIONS.md` that the results contradict

- It says A01 compared with A08 "should be nearly identical". In fact `e[0]` differs (`tp 13` versus `tp 0`).
- The A02–A08 checklist expects Position 1500 at frame 24. The file holds 1447.0731.
- It names an **Expand Property Group** control. The control was not found in the app.
- It says a wrong export should be "exported over the old file". In practice every upload was kept separately and the main file was chosen by approval.

These points are listed for review. The instructions document has not been edited.

## 8. Code check (as recorded on 2026-12-05; historical)

- `git status` was clean before this report.
- The branch head is `67e7574`, the last B4.1 instructions commit. It has no change under `src/` or `scripts/` since `2657b09` (B4.0), and none since then in the working tree.
- This report is the only file added.

## 9. Recovery record (added 2026-12-26; not part of the original)

### Verified again from the original files

- **SHA-1:** all 22 `.tsproj` files match the values in section 1.
- **Integrity:** ZIP test and SQLite `integrity_check` pass on all 22 files; every ZIP entry is stored.
- **File values** in sections 2, 3, 5 and 6: every `K` track, easing record, drawing range, `tf`, thumbnail and Editor State value quoted there was read again from the files. All agree except R1.
- **Diffs** were generated again with the same options. They are new outputs, not the lost ones.
- **Screenshots:** 19 images were matched to their steps by content and time. Their original SHA-1 values were not available in the recovered text, so a match with the lost list **cannot be confirmed**. See `PHASE_B4_1_EVIDENCE_INDEX.md`.

### Known only from the recovered chat text

- The tester's statements (for example "90°" for A10b) and every "not known" about how a value was entered.
- The reviewer's approvals and the decision not to accept A16.
- Section 8.

### Corrections

- **R1 — `me.oD`:** the list of exports in which it did not change is incomplete. The files show that it also stayed the same in **A02** (same as A01) and in the unaccepted **A16** (same as A15).
- **R2 — "Polynomial":** the A02 screenshot shows **Cubic** directly in the preset list; no "Polynomial" group is visible. "Polynomial → Cubic" is the wording of the instructions, not of the app. This agrees with C03 in the Sample C report.
