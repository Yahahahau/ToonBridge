# Phase B4.1 — Evidence index (Samples A, B, C)

Date: 2026-12-26 · **Documentation only. No converter or source change. B4.2 not started.**

This index lists every evidence file of B4.1 by SHA-1. It replaces the file lists that were in `A/notes.md`, `B/notes.md` and `C/notes.md`. Where the Sample A and C reports mention `notes.md`, use this index for the SHA-1 values. The rest of the notes was not recovered as files.

## 1. What happened

- The B4.1 evidence was kept in a workspace outside the repository. That workspace was replaced before 2026-12-26.
- **Lost:** the three `notes.md` files, the original diff outputs, and the unpushed commit `4f1736d` (Sample A report).
- **Not lost:** the files the tester uploaded. Every file below was copied again from those uploads, given its name again, and set to read-only. No original was changed.

## 2. How to read "Check"

| Check | Meaning |
|---|---|
| **match** | SHA-1 computed on 2026-12-26 equals the full value recorded in the project chat when the file was received |
| **match (8)** | as above, but only the first 8 characters were recovered from the chat |
| **no record** | SHA-1 computed on 2026-12-26; no earlier value was recovered, so it cannot be compared |

The file names were chosen when the files were received. They are not the names the app or the tester gave.

## 3. ToonSquid project files (.tsproj)

### Sample A (22 files)

| File | SHA-1 | Role | Check |
|---|---|---|---|
| A00_base.tsproj | de9f85baf59dc306eb6618ba6b6177e0b8164741 | main | match |
| A01_pos_linear.tsproj | e414a905db0016b01a04db6c6021aaddaae11b6f | main | match |
| A02_ease_cubic.tsproj | 1e6c93114be9e8ac2fed987cce1a4151dba13aa1 | main | match |
| A03_ease_cubic_int.tsproj | 25bc15c29cd8e3f447695889223ba937b65bdaec | main | match |
| A04_ease_sine.tsproj | b69055764d783d2a4d4891320a242710a3109322 | main | match |
| A05_ease_hold.tsproj | b330184b8c9a53df5af95da84e17ce179d5d7279 | main | match |
| A06_custom_inout.tsproj | 7c70c582cc18bc0113c061fa1d68dfa531589857 | main | match |
| A07_custom_drag.tsproj | 2ca03f6c3f1b3e64d2989afb4eff49793c638514 | main | match |
| A07b_upload.tsproj | 9091758c4ceb81de7a2d8e335b24362ab031b666 | main | match |
| A08_ease_linear.tsproj | d23c4a1086d61b717113e0fb0af78914f5fabce7 | main | match |
| A09_pos_middle.tsproj | 2ae8c80529295dd42865813b881060058865c476 | main | match |
| A10_rotation.tsproj | 4b6e4a1ec1de7cf5adeaa5971302279b41df8549 | main | match |
| A10b_rotation90.tsproj | 6086c5944a77ea00918b76ac7f816bb48288089d | main | match |
| A11_rotation_720.tsproj | d69921108eb42dc394934d21aeb1fbb777d9e35c | main | match |
| A12_scale_upload.tsproj | c3af11dd24c3215e7bf260ecefb5995688638a02 | evidence only | match |
| A12_scale.tsproj | 335b718d0d52335bf5aa5cf06c1827e75284a036 | evidence only | match |
| A12_scale_fixed.tsproj | 85f0dc3935f5bc0e905182a8511d1c046fe83f27 | main | match |
| A13_scale_xy.tsproj | b3dab1b6baa736f171e4b1f575add34cc68fe909 | evidence only | match |
| A13_scale_xy_redo.tsproj | 80c60d91acf728c41616d2871e5ef7aa96543c40 | main | match |
| A14_opacity.tsproj | fbf3718bde060e85b15d1283a3742517180b21a6 | main | match |
| A15_key_moved.tsproj | 11ddd7de3e2d7cbd055a78a63db2235fdd1eb859 | main | match |
| A16_layer_moved_attempt.tsproj | 6a0dea36daed0db9eb3703aafab83c34b50bb649 | evidence only (not accepted) | match |

### Sample B (7 files)

| File | SHA-1 | Role | Check |
|---|---|---|---|
| B00_base.tsproj | aee3cc4962e0195c465d73a942d7125f7e90dd17 | main | match |
| B01_dont_loop.tsproj | bbf89cbc543aaf7eacd5b5c72ba83ef8f375d57a | main | match |
| B02_boomerang.tsproj | d15796b5fbf1548ee9e8d6ab28f3c881840263c7 | main | match |
| B03_normal.tsproj | 045d006d0504faa9dac9a364be7bdcc66dd4f8d1 | main | match |
| B04_time3.tsproj | d9236822c56a1148fa79b753058a85362e9face9 | main | match |
| B05_own_fps_off.tsproj | 206441907838fb9c9201305342a7e66dd98c44d7 | main | match |
| B05_extra_upload_0814.tsproj | a1158b364ff52ea66bc0fca170971153d2da4999 | evidence only | match |

### Sample C (15 files)

| File | SHA-1 | Role | Check |
|---|---|---|---|
| C00_base.tsproj | 35d6928018db00a7a2b5ac9afb0cbe3e09fdf4c0 | main | match |
| C01_blur_static.tsproj | 1f46e4f3be92ab5dc2c2e34a873a4166916bb66f | main | match |
| C02_blur_keys.tsproj | fe49a21fc582ce68f43d76f8025f3c40ff08d8d5 | main | match |
| C03_blur_cubic.tsproj | ee7f5621fc46a6a0ea6dbb31ed93828a159ea1ff | main | match |
| C04_shadow_static.tsproj | cc0dcfd3f53faa401c9939bb70c19bab4198bda2 | main | match |
| C05_shadow_offset_keys.tsproj | 2ea5b48d1676ede0ea5b692f7d598ef67bfbba7a | main | match |
| C06_shadow_color_keys.tsproj | e231ec0862acf6b067b4a4fab8f2128ed898b55a | main | match |
| C07_adjustments_static.tsproj | bcac74ef1b8663acc52a161bda1473c7e4f2edfa | evidence only | match |
| C07_adjustments_static_retry.tsproj | eec48b7bad88ac41385a4eab717bbc514e0e3f24 | evidence only | match |
| C07_adjustments_static_retry2.tsproj | 58a0e4e0934ffc300c41e4912172c9ed66a22c69 | main | match |
| C08_adjustments_brightness_keys.tsproj | dba3c288d70def830d9bda9f76b5fe8e2b6edad1 | evidence only | match |
| C08_brightness_keys_retry.tsproj | 2a74fc135c35c039342aaacc511ae81a49b3edf2 | main | match |
| C09_adjust_hue_keys.tsproj | 686708b9825022aee2133fe702423ca2277dbfc4 | main | match |
| C10_adjust_contrast_keys.tsproj | ef465263780245421a53ef85afa7015bc073f96e | main | match |
| C11_effect_disabled.tsproj | e3fa86e4c908f99809b610401470f102b26f6c4e | main | match |

All 44 files also pass the ZIP test (every entry stored) and SQLite `integrity_check`, repeated on 2026-12-26.

## 4. Screenshots and recordings

### Sample A (19 files)

| File | SHA-1 | Check |
|---|---|---|
| A02_screenshot.png | 85622ad43870a17be02f6c5c132884e45f4f836c | no record |
| A03_screenshot.png | d5e93f251b8f5db9e410b0608f666a1dccf01549 | no record |
| A04_screenshot.png | 1b6d3a7998418d4aed1b213360d1826d3cd8d58d | no record |
| A05_screenshot.png | 7b2168ed03de930565cb76970205d4052a60dfd5 | no record |
| A06_screenshot.png | f52b927c235adc8faa0fba1ace5b9d36c1cb2afb | no record |
| A07_curve_screenshot.png | 6eb3f806ab0ff60accc308fdddf42573bdd318cd | no record |
| A08_screenshot.png | fcba5b1002d809a5548cf5995904260abf1b69ac | no record |
| A01_key24_readonly.png | bc9c422d470827210de54e447839faaeb7f253d1 | no record |
| A09_screenshot.png | ec36ec4c0be95cd88bacf9ad17768f4b74b63562 | no record |
| A10_screenshot.png | 825150cc1ab5e31b81c338a81485c3fd908c1a50 | no record |
| A11_screenshot.png | 77a8a41a0c4747227b25f9a8e3f9aed9be687cde | no record |
| A12_screenshot.png | 0967a9b93dfa2944c1c3c0015ceaf61799092372 | no record |
| A12_screenshot2.png | 1dad4b4c8fe03d67f40e87366155afaab73dd3b2 | no record |
| A12_screenshot3.png | cebe28c3d79c275b385c9ee7c13381c3c829a919 | no record |
| A13_screenshot.png | 93134a6555b84de732c8561ca258c5af1f85e0a7 | no record |
| A13_redo_screenshot_f23.png | eecac468535d5e2002bce5ad08f1a2515c7fd1d2 | no record |
| A14_screenshot.png | 9e64300eae3c8b7c911c152eadb9202ebc32888e | no record |
| A15_screenshot.png | ad2884fa8bf4b42efd1c50f624172afec5fada7b | no record |
| A16_attempt_screenshot.png | 1ec0406c62d9ddd6e40ff62c10c50e096b7d5667 | no record |

The 19 Sample A images were matched to their steps by looking at the content and the upload order. No screenshot exists for A00, A07b, A10b or for the exported state of A01 (`A01_key24_readonly.png` was taken later).

### Sample B (13 files)

| File | SHA-1 | Check |
|---|---|---|
| B00_screenshot.png | 954b37c099dff783f5a7a3f04a217c1b5c8de973 | match |
| B00_inspector_screenshot.png | 43a759ba5d284db64bfa655bd7ecb1d83c700173 | match (8) |
| B01_inspector_screenshot.png | b38430fb5403afb5acfd48a486026f5859f1afc0 | match |
| B01_canvas_f5.png | 6ad13e488ffbfd47a4046b46f4daa5c37baeff0e | match (8) |
| B01_canvas_f10.png | cc746cb10b36f24c77e53a2986b40405b9175c61 | match (8) |
| B02_inspector_screenshot.png | 7d9a1641c35bfd08af35474090a521e2a40c0c23 | match |
| B02_screen_recording.mp4 | 3ca12a4ab41ed12715c179e3409fcf22ad4e70da | match |
| B03_loopmodes_screenshot.png | de9fa2e18348a65056f439af0a82a14e30bb06d6 | match |
| B04_inspector_screenshot.png | 307d11aec52c7377f93e730d9590bed1ed6a7723 | match |
| B04_screen_recording.mp4 | 5c46dc18531b70009a3b71b5d158de77ddcbfbaa | match |
| B05_inspector_screenshot.png | 1b942461cc072e220df8b4d6d29e0133ba37d09f | match |
| B05_screen_recording.mp4 | ab41b8ba34fd225b5b1339622f57736b77012a84 | match |
| B05_screen_recording_redo.mp4 | d53d198c8068d268a88e98a11c2ed32e55008ce6 | match |

### Sample C (21 files)

| File | SHA-1 | Check |
|---|---|---|
| C00_inspector_screenshot.png | 4a44138945339b63c1703654de84ff6e72df6925 | match |
| C01_screenshot_1.png | e58eedd1df25f40d907f87d22f96e280864bb2b5 | match |
| C01_screenshot_2.png | af528d3aa2788c8e6d5c5b51ceab4ffd0843db53 | match |
| C01_screenshot_3.png | aca9503584db679bf5fe69b2c37deb3bee6bc391 | match |
| C02_screenshot.png | 7772d5f83f97a858be0344a8c4f50b2fb4a18707 | match |
| C03_screenshot.png | b665f19dc3551ff8076a4f8f6cf14d76341e3a9f | match |
| C04_screenshot.png | 250d6972b75589804360c8f0c9d7f80e05958970 | match |
| C04_inspector_scrolled.png | 196360402ae8de410c3e1075ab54d01725890ac3 | match |
| C04_color_picker.png | bdc4bc630bfc651378c764e8b95543207e15d872 | match |
| C05_screenshot.png | 8cf3dc5e8b4789aaa6139c92197be286b3cbc36e | match |
| C06_screenshot_timeline.png | 45f97d9d5f2e0f7dae659d832aa17a4f90ad503e | match |
| C06_screenshot_values.png | 8e2a4d447145491e7cac57fc075298de9c424880 | match |
| C07_screenshot.png | 5b4382f04a4b2d9200bcee630511d26ddc2ab909 | match |
| C07_retry_screenshot.jpg | 1bfab8c452200c47427a45b21c9b3764def06f25 | match |
| C07_retry2_screenshot.png | c8b542423b34fa61b6a304bf384a366778959197 | match |
| C08_screenshot.png | a10aeb51771071f57b54586f656709f71fadb409 | match |
| C08_retry_screenshot.png | 9773bd055ecb512ef540df39bb5c916db47c0334 | match |
| C09_screenshot.png | 90fd2dbc6095fd3744d3d89f2d8ad79ef66875fe | match |
| C10_screenshot.png | 5091ad83af98309261ed5602cf30065e788d3003 | match |
| C11_screenshot_1.png | b8c05596309d55bb721ee9ea144b3ef5cea65048 | match |
| C11_screenshot_2.png | 2db561f8ea2731417c5c9567b57c06d0317a8288 | match |

Totals: 31 match, 3 match (8), 19 no record, 0 mismatch.

## 5. Diffs

The diffs were made again on 2026-12-26 with `scripts/tsproj-diff.ts` at `67e7574`:

- `--match id --ignore LD --ignore lMD` for every pair except one;
- `--match name` for A00 → A01, because they are separate projects.

They are new outputs and are not claimed to be identical to the lost ones. They can be produced again at any time from the files in section 3.

## 6. Where each kind of statement comes from

| Source | Used for |
|---|---|
| **Files, read again on 2026-12-26** | all field values, tracks, ids, drawing ranges, thumbnails, SHA-1 values |
| **Screenshots and recordings, still available** | what the app showed |
| **Project chat only** | the tester's statements (typed, dragged, "90°"), the reviewer's approvals, and the text of the Sample A report |

## 7. Consistency check of the B4.1 documents

Findings only. `B4_SAMPLE_INSTRUCTIONS.md`, `PHASE_B4_NATIVE_FEATURE_INVESTIGATION.md` and the Sample C report were **not** edited.

### Between the three reports

| Topic | A | B | C | Result |
|---|---|---|---|---|
| Track record shape `f`, `v`, `e`, `t` | verified | no tracks | verified | agree |
| Key made by the app: `{tp:13, iC:[1,1], oC:[0,0]}` | yes | — | yes | agree |
| Cubic at Intensity 100 % = `{tp:2}` | A02 | — | C03 | agree |
| "Polynomial" group in the app | not visible (correction R2) | — | not present | agree |
| `t` inside a track | 0, 2 | — | 0, 5 | agree; meaning not known |
| Static `t` on the symbol layer | — | Time 3 ↔ `t: 3` | — | a different place from the track's `t`; no link assumed |
| `eS.pCS[].lo.en` | false → true at A07 | true | false | recorded only; not read as a loop setting |
| `me.mO` | not mapped | not mapped | not mapped | agree |
| Thumbnails | appeared in A04, A05 | appeared in B01, B03 | none | agree: need not known |

### Plan compared with results

| `B4_SAMPLE_INSTRUCTIONS.md` | Result |
|---|---|
| easing "Polynomial → Cubic" (A02, C03) | Cubic is directly in the list |
| A01 and A08 "should be nearly identical" | `e[0]` differs: `tp 13` and `tp 0` |
| Expand Property Group (A13) | not found by the tester |
| A16: move the whole drawing | not done; the drawing was split. Not accepted |
| B06: Start/End range | not available in the current interface |
| C09: Hue unit, degrees or % | % |
| C04: static colour and offset | not found in the C04 row |
| export over the old file after a mistake | every upload was kept separately instead |
| project names "B4 Sample A" and "B4 Sample B" | the files say "01_position_linear" / "A09_pos_middle" and "B00_base" |
| write the app and iPadOS versions in notes | not recorded for any sample |

### Statements in `PHASE_B4_NATIVE_FEATURE_INVESTIGATION.md` that are now out of date

| It says | Now |
|---|---|
| `tp`: 1 and 13 have been seen | also 0, 2, 8, 11 |
| what `rot` is measured in: not known | radians (A10b, A11) |
| `lo` occurs only with `md: 1` | `md: 0` also seen (B01) |
| no `K` on types 100, 101, 104 | seen on all three (C02, C05, C08) |
| no `Vi` on content layers | still true for types 1, 3, 4; `Vi: false` seen on an effect row (C11) |

### Still open across B4.1

1. Whether `f` counts from the drawing start or the scene start.
2. The meaning of the track's `t`.
3. The easing codes that were not tested, and which handle `iC` and `oC` describe.
4. The separate meaning of `lo.md`, `lo.en`, `lo.s`, `lo.e` and `lo.v`.
5. What `oFR` does when the clip and scene frame rates differ.
6. Whether a missing field always means the app default.
7. What the empty `sa` track is for. It must be kept in the data.

### Points in the Sample C report to read with this index

The Sample C report is locked at SHA-1 `973749db7b835016d5c067506a64f70279d66c54` and is committed without any change, as the reviewer asked. Four of its statements describe the time when it was written, and are explained here instead:

| Where | It says | Read it as |
|---|---|---|
| header | "Draft for review. Not committed." | The state when it was written (test date 2026-12-05). The text is the reviewer's accepted final version; "Draft" does not lower the status of any sample. Its section 7 lists the approved steps |
| section 8 | "No commit, push or merge." | True when written. The report was committed later, together with this index |
| section 1 | originals, screenshots, diffs and `notes.md` are kept in the B4.1 workspace | That workspace was replaced. The originals and screenshots were restored, the diffs were made again, and `notes.md` is lost (sections 1 and 5 of this index) |
| section 2 | the 21 screenshot SHA-1 values are in `C/notes.md` | Use section 4 of this index. All 21 are listed there and match the values recorded in the chat |

**What the loss of `C/notes.md` means:** the working notes themselves cannot be checked any more. The findings of the Sample C report do not depend on them alone: the file values can be read again from the `.tsproj` files, and the app values from the 21 screenshots. The tester's statements and the approvals are known only from the project chat.

## 8. Reviewer status

| Sample | Status |
|---|---|
| A | A00–A15 approved; A16 not accepted. The report is a reconstructed / recovered copy |
| B | B00 accepted as baseline; B01 file comparison passed; B06 not available in the current interface. B02–B05 were approved on 2026-12-26 (before that: Pending confirmation), as listed below |
| C | C00–C11 approved, with the accepted files listed in the Sample C report |

| Step | Experimental result | Reviewer |
|---|---|---|
| B02 | Verified with limitations | Approved |
| B03 | Verified with limitations | Approved |
| B04 | Verified (only Time = 3, under the tested conditions) | Approved |
| B05 | Verified with limitations (only the switch and the files examined) | Approved |

The approval of B02–B05 accepts the experimental results. It does not confirm the internal meaning of any field. The unknowns and limitations in the Sample B report stay in force.

**Follow-up:** test the own frame rate switch with a clip whose frame rate differs from the scene's, before the converter uses `oFR`. Not done.

## 9. Backup of the evidence

- `ToonBridge-B4.1-evidence.zip`, 30,932,417 bytes, SHA-1 `e9aa13107de29dc207cb57fadc49d49b3960e69d`. It holds the originals, screenshots, recordings, diffs and a `SHA1SUMS.txt`.
- The reviewer saved it to Google Drive on 2026-12-26. The name and size there were checked and are the same; the SHA-1 of the Drive copy was not computed.
- The `docs/` folder inside the ZIP holds an earlier version of the Sample B report and of this index. For the documents, the repository is the valid copy.
