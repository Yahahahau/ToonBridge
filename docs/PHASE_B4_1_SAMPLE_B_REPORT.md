# Phase B4.1 — Sample B final report (symbol loop mode, Time, own frame rate)

Date: 2026-12-26 (tests made 2026-12-05) · Branch `phase-b3-core-timeline-fidelity` · **Final report. B02–B05 approved on 2026-12-26 with the scope in section 7. No converter or source change. B4.2 not started.**

## 1. How this report was made

`B/notes.md`, the working notes of Sample B, was lost when the workspace was replaced. This report was therefore built again from the original files, and not copied from the notes. Each statement carries one of these labels:

| Label | Meaning |
|---|---|
| **[F]** | read again from the original `.tsproj` files on 2026-12-26 |
| **[S]** | seen in the original screenshot or screen recording |
| **[T]** | the tester's words, recovered from the project chat; there is no file that proves it |
| **[R]** | a reviewer decision, recovered from the project chat |

- **Project:** one ToonSquid project (id `67DB41B8…`), named "B00_base" in every file [F]. The plan's name was "B4 Sample B".
- **Comparison:** `scripts/tsproj-diff.ts --match id --ignore LD --ignore lMD`, run again on 2026-12-26.
- **Checks on all 7 files [F]:**
  - SHA-1 equals the value recorded on 2026-12-05.
  - The ZIP test passes and every entry is stored.
  - SQLite `integrity_check` is `ok` on all 3 databases.
- **Unchanged in every file [F]:**
  - the clip "Counter4" (`B4DEB247….tsanim`, SHA-1 `df959573…`);
  - the scene drawing `866BD011` (frames 1–24);
  - `cl` and `tf.p` of the symbol layer.

## 2. Files

### Main samples

| Step | What was done | File | SHA-1 | Reviewer |
|---|---|---|---|---|
| B00 | Baseline | B00_base.tsproj | aee3cc4962e0195c465d73a942d7125f7e90dd17 | accepted as baseline [R] |
| B01 | Loop Mode → Don't Loop | B01_dont_loop.tsproj | bbf89cbc543aaf7eacd5b5c72ba83ef8f375d57a | file comparison passed [R] |
| B02 | Loop Mode → Boomerang | B02_boomerang.tsproj | d15796b5fbf1548ee9e8d6ab28f3c881840263c7 | Verified with limitations — **Approved** [R] ¹ |
| B03 | Loop Mode → Normal, chosen by hand | B03_normal.tsproj | 045d006d0504faa9dac9a364be7bdcc66dd4f8d1 | Verified with limitations — **Approved** [R] ¹ |
| B04 | Time → 3 | B04_time3.tsproj | d9236822c56a1148fa79b753058a85362e9face9 | Verified (only Time = 3, under the tested conditions) — **Approved** [R] ¹ |
| B05 | Use own Frame Rate → off | B05_own_fps_off.tsproj | 206441907838fb9c9201305342a7e66dd98c44d7 | Verified with limitations (only the switch and the files examined) — **Approved** [R] ¹ |
| B06 | Start/End range | no file | — | recorded as "Not available in current UI" [R] |

¹ Approved by the reviewer on 2026-12-26, after the audit in section 7. Until then these four steps were "Pending confirmation", because no separate approval message from 2026-12-05 was found. The approval accepts the experimental results; **it does not confirm the internal meaning of any field.**

The reviewer told us to close Sample B on 2026-12-05 08:18 [R].

### Evidence only (not a main sample)

| File | SHA-1 | Why it was kept |
|---|---|---|
| B05_extra_upload_0814.tsproj | a1158b364ff52ea66bc0fca170971153d2da4999 | Sent without being asked for. The symbol layer has an extra `tf.s = [1, -1]` |
| B05_screen_recording.mp4 | ab41b8ba34fd225b5b1339622f57736b77012a84 | Recorded while Scale Y was −1, so it does not show the exported B05 state |

SHA-1 values of the screenshots and recordings are in `PHASE_B4_1_EVIDENCE_INDEX.md`.

## 3. Verified from file

### Structure

1. **Scene:** the symbol layer `D6485AD2` (type 4) sits in drawing `866BD011` (frames 1–24) of the timeline layer "Counter4", and refers to clip `B4DEB247` through `cl.id` [F].
2. **Clip "Counter4":** 24 fps, 4 drawings of one frame each. Their fill colours are 1 red, 2 green, 3 blue, 4 yellow [F].

### What each step changed on the symbol layer

3. All of these are top-level keys of the symbol layer's `data` [F]:

   | Step | Compared with | Change on the symbol layer |
   |---|---|---|
   | B01 | B00 | `lo` added: `{md: 0, en: false, s: null, e: null, v: 1}` |
   | B02 | B01 | `lo.md` 0 → 1 and `lo.en` false → true |
   | B03 | B02 | `lo` removed |
   | B03 | B00 | none |
   | B04 | B03 | `t: 3` added |
   | B05 | B04 | `oFR: false` added |

   No other layer, drawing or clip value changed in any of these steps.

### File ↔ app pairs

4. The file value is [F]; the app value is [S] from the step's screenshot. **No wider meaning is assigned to any single field.**

   | In the file | In the app | Step |
   |---|---|---|
   | no `lo` | Loop Mode: Normal | B00, B03, B04, B05 |
   | `lo {md: 0, en: false, …}` | Loop Mode: Don't Loop | B01 |
   | `lo {md: 1, en: true, …}` | Loop Mode: Boomerang | B02 |
   | no `t` | Time: 1 | B00 |
   | `t: 3` | Time: 3 | B04, B05 |
   | no `oFR` | Use own Frame Rate: on | B00, B01, B02, B04 |
   | `oFR: false` | Use own Frame Rate: off | B05 |
   | `tf.s [1, -1]` | Scale X 1, Scale Y −1 | evidence only |

> **How to read "no field" and "not found".** They mean that the field was not found in the files and rows inspected for Sample B. They do not confirm that ToonSquid has no such field.

## 4. Verified from app

### Colours on the canvas

The recordings were stepped one frame at a time. All captured video frames were extracted again on 2026-12-26 and the playhead label was read next to the canvas colour [S].

| Scene frame | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| B02 Boomerang, Time 1 (Time not visible after B00) | red | green | blue | yellow | blue | green | red | green | blue | yellow |
| B04 Normal, Time 3, own frame rate on | blue ¹ | yellow | red | green | blue | yellow | red | green | blue | yellow |
| B05 Normal, Time 3, own frame rate off ² | blue | yellow | red | green | blue | yellow | red | green | blue | yellow |

¹ From the B04 screenshot; the recording starts at frame 2.
² From the second recording (`B05_screen_recording_redo.mp4`), in which the Inspector shows Scale Y 1, Normal, own frame rate off and Time 3.

Read as frames of the clip, by colour:

- **B02:** 1, 2, 3, 4, 3, 2, 1, 2, 3, 4
- **B04 and B05:** 3, 4, 1, 2, 3, 4, 1, 2, 3, 4

### Don't Loop

- In B01 the canvas shows the red square at frame 1 and **no square at frames 5 and 10** [S]. The symbol layer's drawing still covers frames 1–24 [F].

### Interface

- The LOOP MODES list has three items: Don't Loop, Normal, Boomerang (B03) [S].
- The Symbol panel shows Clip, Loop Mode, Use own Frame Rate and Muted, and a separate Time section [S].
- **B06:** no Start/End or loop range control is visible in that list or panel [S], so no file was made.

## 5. Observations (recorded, not interpreted)

- **Choosing Normal by hand leaves the same layer data as never choosing it:** B03 and B00 do not differ on the symbol layer.
- **`lo.s` and `lo.e`** are null in every `lo` seen here.
- **`{md: 1, en: false}`** appears in an earlier sample listed in the investigation report. It was not produced in Sample B, so which app setting it belongs to is not known.
- **`eS.pCS[Scene 1].lo`** has the same keys as the symbol layer's `lo`, but it is Editor State. It stayed `{md: 0, en: true, s: null, e: null, v: 1}` in all 7 files, whatever Loop Mode was chosen. It is not read as the symbol's Loop Mode.
- **The name `t`** is used both here (static, on the symbol layer) and inside `K` track records (Samples A and C). No link is assumed. Earlier samples in the investigation report have a keyframe track named `ti`; Sample B made no Time keyframes.
- **Own frame rate:** frames 1–10 look the same with the toggle on and off. The clip and the scene are both 24 fps, so this sample cannot show an effect.
- **Editor State:** `me.mO` rose at every step (3, 6, 9, 13, 14, 19; 21 in the extra upload). `me.oD` changed only at B03. Neither is mapped.
- **Generated Assets:** thumbnails appeared for the clip in B01 and for Scene 1 in B03. The two files are identical (6312 bytes, SHA-1 `fb32a06f…`). Whether ToonSquid needs them is not known.
- **Timeline strip thumbnails** are not a frame-by-frame view and were not used as evidence of playback order.

## 6. Unknown / Limitations

1. The separate meaning of `lo.md`, `lo.en`, `lo.s`, `lo.e` and `lo.v`. `md` and `en` changed together between B01 and B02.
2. Whether a missing `lo`, `t` or `oFR` always means the app default. Only the pairs in section 3 are supported.
3. What `oFR` does to playback. This needs a clip whose frame rate differs from the scene's.
4. Whether `lo.s` / `lo.e` can be set anywhere in the app. Only the Loop Modes list and the Symbol panel were inspected.
5. How `t` combines with Don't Loop or Boomerang, and with a drawing that does not start at frame 1. Neither was tested.
6. Which field stores Muted. It was never changed.
7. **Frames not observed:**
   - B01: frames 2–4, 6–9 and 11–24;
   - B02, B04, B05: frames 11–24;
   - B00 and B03: frames 2–24. The Normal loop at Time 1 was therefore **not** recorded frame by frame.
8. **B05 was not made from B00 alone.** The instruction named B00 as the base, but the project still had Time 3 from B04. B05 is B04 plus the toggle, and was compared with both.
9. **Scale Y −1** appeared after the B05 export. How it happened, and how it was put back, are not known. No file was exported after it was put back, so the project's file state during the second recording is not confirmed.
10. **Frames left out:** a few captured video frames show the playhead label and the canvas one step apart, probably because the screen was still updating. They were not used.
11. **How values were set:** Time 3 was typed [T]. The other steps were not stated.
12. **Plan differences:** B02 was received before B01 was fully closed. The square is about 530 px, not 200 px. B05's file is named `B05_own_fps_off`, not `B05_own_fps`.
13. The ToonSquid and iPadOS versions were not recorded. Screenshots and recordings come from the open project, not from the exported files.

## 7. Audit and approval of B02–B05 (2026-12-26)

### What the audit added

- The files were compared again with `tsproj-diff`, and a second time with a separate script that hides nothing. Both gave the changes listed in section 3. The second one also showed the save timestamps `LD` and `lMD`.
- **Order in time.** The times below come from the layer's `LD` [F], the screenshot's own date [S], the ZIP entry dates [F] and the recording's creation date [S]. All are shown in Thai time (UTC+7).

  | Step | Last edit (`LD`) | Screenshot | Export | Recording started |
  |---|---|---|---|---|
  | B02 | 07:38:09 | 07:38:16 | 07:38:20 | 07:40:28 |
  | B03 | 08:02:30 | 08:02:32 | 08:02:42 | none |
  | B04 | 08:05:28 | 08:05:33 | 08:05:44 | 08:08:41 |
  | B05 | 08:10:59 | no date in the file | 08:11:28 | 08:16:27 (second recording) |

  For B02, B03 and B04 the screenshot lies between the last edit and the export. It therefore very likely shows the exported state. This is an inference, not a direct proof.
- **B05, evidence-only pair:** the first recording (08:13:54) lies between the last edit (08:13:49) and the export (08:14:42) of `B05_extra_upload_0814.tsproj`. Both show Scale Y −1, the switch off and Time 3, and the colours of frames 1–10 are the same as in the second recording. This supports the second recording; the pair stays evidence only.

### Approved status

| Step | Experimental result | What the approval covers | Reviewer |
|---|---|---|---|
| B02 | Verified with limitations | `lo.md` 0 → 1 and `lo.en` false → true together ↔ Boomerang; the colours of frames 1–10 | Approved |
| B03 | Verified with limitations | in this project, `lo` is absent when Normal is chosen by hand | Approved |
| B04 | Verified | only `t: 3` ↔ Time 3, with Normal, own frame rate on and a drawing that starts at frame 1; the colours of frames 1–10 | Approved |
| B05 | Verified with limitations | only the pair `oFR: false` ↔ switch off, in the files examined | Approved |

**Scope of the approval:** it accepts the experimental results above. It does not confirm what any field means inside ToonSquid, and it does not remove any point in section 6.

### Follow-up before use in the converter

- **Own frame rate with different rates — not done.** Use a clip whose frame rate differs from the scene's (for example 12 and 24 fps) and compare the switch on and off. This must be done **before the converter uses `oFR`**.
- **Optional:** record frames 1–10 after choosing Normal by hand (B03).

## 8. Status

- B00–B05 have a file, and B06 is recorded as not available in the current interface.
- B00 is accepted as the baseline, the B01 file comparison passed, and B02–B05 are approved with the scope in section 7.
- No retest is needed for the approved results.
- No converter or source change. B4.2 not started.
