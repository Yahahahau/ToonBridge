# Phase B4 — ToonSquid Native Feature Mapping: Investigation Report

Date: 2026-12-04 · Branch `phase-b3-core-timeline-fidelity` @ `ee129a1` · **Investigation only. No B4 code has been written.**

The goal of B4 is to write more of an Animate file as **native, editable** ToonSquid structures instead of baked frames, without guessing the format. This report lists what is still unknown, what evidence already exists, and the smallest ToonSquid-made sample that would settle each question.

## 1. Evidence base (what counts as proof)

| Source | What it proves |
|---|---|
| 6 app-made samples in the repo's test inputs: `00_baseline` (2 copies), `Effect`, `Perspective_revert_engineer`, `Project_test`, `Frame` | Key names and values ToonSquid itself writes. Census below, re-run 2026-12-04 |
| B3.5 device run, 2026-12-04 (`TOONSQUID_DEVICE_TEST_PLAN.md`) | On a real iPad: `Vi:false` hides a layer and survives save/reopen; symbol **Time** is 1-based from the drawing start; with no `lo` written the app shows *Normal (Loop)*; per-frame Gaussian Blur rows show the expected radius |
| ToonSquid handbook (summarised in `FEATURE_COMPATIBILITY_MATRIX.md`) | Which features exist in the app. It does **not** give file keys |
| Real files (Boyfriend_But_Better, BF and GF via patched JPEXS) | How often each Animate feature actually occurs, for ranking |

Anything not in these sources is treated as **unknown** and is not written.

### Census of the app-made samples (2026-12-04)

| Layer type | Seen in | Keys observed |
|---|---|---|
| 0 pixel | 00_baseline, Project_test | `tf`, `lMD` (+ `DVTX` textures, not decoded) |
| 1 vector | 00_baseline, Frame, Project_test | `s`, `tf`, `op`, `bM`, **`K`** (2 layers) |
| 2 text | 00_baseline, Project_test (15 layers) | `t`, `fS`, `fN`, `tf`, `op` |
| 3 path | 4 samples (104 layers) | `p`, `fC` (incl. gradient `g`), `sW`, `sC`, `sA`, `cS`, `jS`, `bM`, `op`, `Ef`, **`MD`** |
| 4 symbol | 4 samples (31 layers) | `cl`, `tf`, `op`, **`lo`** (4), **`K`** (6) |
| **7 (unknown)** | Project_test only, 2 layers named "Layer 1" inside timeline layer `IMG_3705` (frames 4 and 5) | Only `Na` and common keys. **Meaning unknown** |
| 9 audio | 00_baseline | `aC` |
| 10 timeline | all | `dr`, `Vi`, `MD` (1), `iA` (1) |
| 11 background | all | `if`, `Vi` |
| 100 / 101 / 104 | Effect | Blur `r`; Drop Shadow `r`, `os`, `c`; Adjustments `b`, `c`, `h`, `s`. **No `K` on any of them** |
| 121 Perspective | Perspective_revert | `c0..c3`, **`K` with track names `cx,0` … `cy,3`** |

Other observations:
- **Clip keys:** `ma` (markers) is always empty.
- **Loop settings:** `lo` occurs only as `{md:1, en:false|true, s:null, e:null, v:1}`.
- **Masks:** `MD` occurs once, with `{cl:true, hM:false, iv:false}`, on both a timeline layer and its path layer.

### Keyframe track (`K`) as written by the app

Example from `00_baseline`, symbol layer: a position change over 16 frames.

```
"pos", {"t":2, "f":[0,16], "v":[{"p":[4654.17,943.70]},{"p":[5488.14,943.70]}],
        "e":[{"md":0,"tp":1}, {"iC":[1,1],"oC":[0,0],"tp":13}]}
"sX",  {"t":0, "f":[0], "v":[1], "e":[{"iC":[1,1],"oC":[0,0],"tp":13}]}
"ti",  {"t":1, "f":[0], "v":[1], ...}
```

**Already known:**
- One record per property: `pos`, `sX`, `sY`, `rot`, `op`, `ti`.
- Keyframe frames `f`, values `v`, and one easing record `e` per keyframe.

**Not known:**
- What `t` means: 0, 1 and 2 have all been seen.
- What the `tp` codes mean: 1 and 13 have been seen.
- The meaning and scale of `iC` / `oC`, and of `md`.
- Whether `f` is relative to the drawing start.
- What `rot` is measured in.

## 2. Per-feature findings

Classification: **Supported** (written natively, device-verified) · **Partially supported** · **Unsupported** · **Needs device/schema investigation**. "In your files" = occurrences in Boyfriend_But_Better / BF / GF.

### A. Native transform tweens (position, scale, rotation, opacity, Time)

| | |
|---|---|
| Today | Classic tweens are baked: one drawing per frame (`TWEEN_BAKED`, approx). Editable in ToonSquid only frame by frame |
| In your files | 52 / 6 / 0 tween keyframes |
| Question | How does ToonSquid encode a keyframed transform? (`t`, `f` origin, `tp`/`md`/`iC`/`oC`, units of `rot`, how `sX`/`sY` combine with `tf`) |
| Evidence enough? | **No.** Structure is observed, meanings are not. One 2-key `pos` track and constant tracks only |
| Minimal sample (extends Q10) | One symbol layer, one drawing of 30 frames:<br>• position keys at frames 1 / 11 / 21 / 30, set to **Linear**, **Ease In Out** and a **custom curve**<br>• a rotation of +90° and a scale of 1 → 2 between two of those keys<br>• opacity 100 % → 0 %<br>• a second drawing that starts at frame 31 with its own keys |
| Inspect | The `K` records of both drawings: `t`, `f`, `v`, `e` per key. Compare with the values shown in the app |
| Expected conversion | Animate classic tween → one drawing over the tween span with `K` keys at the keyframes. Easing mapped only where a `tp` is decoded; otherwise keep baking. New `TWEEN_NATIVE` (info); `TWEEN_EASE_APPROX` when the curve is fitted |
| Failure diagnostics | Undecodable ease → fall back to the baked path and report `TWEEN_BAKED` as today. The validator must check `f` ascending, matching `v` and `e` lengths, and known `tp` values only |
| Class | **Needs device/schema investigation** |

### B. Symbol loop mode and range (`lo`)

| | |
|---|---|
| Today | No `lo` is written. The device shows *Normal (Loop)*. Play Once / Single Frame / reverse / Last frame are split into drawings with Time (device-verified for loop and reverse) |
| In your files | 12 / 15 / 0 Play Once or Single Frame instances |
| Question | `lo.md` values for Don't Loop / Normal / Boomerang. What `en` switches. Units and origin of `lo.s` / `lo.e` (Start/End) |
| Evidence enough? | **No.** Only `md:1` was seen, with `en` true and false. The meaning of `md:1` is not even confirmed |
| Minimal sample (Q6) | Four symbol layers on the same clip:<br>• *Don't Loop*<br>• *Normal*<br>• *Boomerang*<br>• *Normal* with Start/End set to 3–5 |
| Inspect | `lo` of each layer, against the values shown in the app |
| Expected conversion | Play Once → Don't Loop on one drawing. Loop with `lastFrame` → Start/End. Single Frame stays a held Time. Reverse stays baked (no reverse mode in the handbook). Fewer drawings, editable loop setting |
| Failure diagnostics | Unknown `md` value → keep the current splitting. `TS_LOOP_MODE` stays for modes ToonSquid lacks |
| Class | **Partially supported** (correct playback by baking, device-verified). Native form **needs investigation** |

### C. Effect properties and their keyframes

| | |
|---|---|
| Today | Blur, Drop Shadow and Adjustments are written as effect rows. Tweens are baked as a new row per frame (B3.3, device-verified for blur) |
| In your files | 20 / 20 / 0 filters, including the `retry confirm` blur tween |
| Question | Can effect values be keyframed, and with which track names? Perspective uses `cx,0` style names, which suggests `<property>` or `<property>,<index>` |
| Evidence enough? | **No.** No `K` on types 100, 101 or 104 has been seen |
| Minimal sample | One path layer with a Gaussian Blur whose radius is keyed 0 → 40 over 10 frames. One Drop Shadow with a keyed offset and colour. One Adjustments with keyed brightness |
| Inspect | `K` on rows 100, 101 and 104: track names and value shapes, especially the colour |
| Expected conversion | Filter tween → one drawing and one effect row with keyed values. This depends on **A** for the easing |
| Failure diagnostics | Unknown track → keep baking, `TWEEN_FX_BAKED` as today |
| Class | **Partially supported** (static values and baked tweens). Native keys **need investigation** |

### D. Gradients

| | |
|---|---|
| Today | Fills use the first colour only (approx) |
| In your files | 3 linear and 4 radial gradients in BF and GF (0 in Boyfriend_But_Better) |
| Question | Linear: what coordinate space `s`/`e` use (layer-local or path-local; the sample uses `[0,0]` → `[534,534]`), how the matrix maps, and whether spread modes exist. Radial: the `t` value, the radius and the focal point. Gradient strokes |
| Evidence enough? | **Linear: partly** (structure observed: `fC.g{s,e,t:0,g:{c:[{c,l}]}}`). **Radial: no** |
| Minimal sample (Q1) | Three path layers, each a 200 px square moved away from the origin:<br>• a linear gradient from left to right<br>• a linear gradient rotated 45°<br>• a radial gradient off-centre, with 3 stops including one with alpha<br>Plus one path with a gradient stroke |
| Inspect | `fC.g` / `sC` values against the shape's `p` points and `tf` |
| Expected conversion | Animate gradient matrix → `s`/`e` (and the radial fields), all stops kept. Fills move from vector layers (type 1) to path layers (type 3), the only layer type with gradients. Bitmap fills stay unsupported |
| Failure diagnostics | Focal point, spread or `interpolationMethod` not representable → `GRADIENT_APPROX` with the location |
| Class | **Needs device/schema investigation**. Linear is closest to implementable |

### E. Masks and clipping

| | |
|---|---|
| Today | Mask layer dropped, masked layers drawn unmasked (`LAYER_MASK`, loss) |
| In your files | 0 |
| Question | What `MD.cl`, `hM` and `iv` mean. Which layers a mask applies to (the handbook says the mask is **below** the masked layer). Whether it works on symbol layers. Why `MD` appears on both the timeline layer and its path layer |
| Evidence enough? | **No.** One configuration seen, all flags false except `cl` |
| Minimal sample (Q3) | Three layers: a red square at the top, a vector circle below it set as a mask with **Toggle Mask**, and a symbol layer at the bottom. Then the same file with *invert* on, and once with *hide mask* |
| Inspect | `MD` on every layer, the `lO` order, and which layers carry `cl` |
| Expected conversion | Animate mask layer + masked children → ToonSquid mask below the masked layers, converted to an alpha shape |
| Failure diagnostics | Masks that animate per frame, or masks over many layers that the format cannot express → keep today's loss diagnostic |
| Class | **Unsupported** today. **Needs device/schema investigation** |

### F. Layer folders and group layers

| | |
|---|---|
| Today | Folders flattened with their children kept (info). `DOMGroup` flattened (approx, not grouped) |
| In your files | 0 |
| Question | The JSON and type of a ToonSquid group layer, and where the child layers live. Is type 7 a group? It is unlikely: it only appears inside a drawing of `IMG_3705`. Also whether a group has its own loop mode (handbook) |
| Evidence enough? | **No** |
| Minimal sample (Q4) | A group with two layers, a nested group, and a group set to Boomerang |
| Inspect | New layer types, parent references, `lO` |
| Expected conversion | Animate folder → group layer, keeping the hierarchy |
| Failure diagnostics | Unknown structure → keep flattening, `LAYER_IN_FOLDER` |
| Class | **Needs device/schema investigation** (low priority) |

### G. Symbol and instance visibility

| | |
|---|---|
| Today | Layer visibility: **Supported** (`Vi:false`, device-verified B3.5). Instance `isVisible="false"`: shown, reported (`INSTANCE_HIDDEN`, loss) |
| In your files | 0 |
| Question | Is there a visibility flag on a content layer (types 1, 3, 4), or only on timeline layers? |
| Evidence enough? | Layer: **yes**. Instance: **no.** No `Vi` was ever seen on types 1, 3 or 4 |
| Minimal sample | Within one timeline layer, hide a single symbol or shape if the app allows it |
| Inspect | Any new key on that content layer |
| Expected conversion | Use the native flag if one exists. The alternative `op:0` keeps the art invisible with an observed key, but it is a different meaning, so it needs your approval and an approx diagnostic |
| Class | Layer: **Supported**. Instance: **Needs device/schema investigation** |

### H. Motion guides

| | |
|---|---|
| Today | Guide art kept hidden (`[Guide]`, device-verified). Guided tweens move in a straight line (`LAYER_MOTION_GUIDE`) |
| In your files | 0 |
| Question | Does ToonSquid have motion paths at all? Nothing in the handbook summary or the samples says so |
| Evidence enough? | Enough to say there is **no native form**. Baking along the path needs **no** new schema (per-frame drawings, as today) |
| Minimal sample | Only if the app has a path feature: one symbol following a curved path |
| Expected conversion | Bake positions along the guide path (and orient to path), approx diagnostic |
| Class | **Unsupported natively**. A baked approximation is possible without new schema |

### I. Advanced colour effects and tint

| | |
|---|---|
| Today | Brightness → Adjustments. Tint and advanced RGB offsets/multipliers dropped (`FX_NO_EQUIVALENT`, loss) |
| In your files | 0 |
| Question | Which effects ToonSquid offers (a colour overlay, fill or tint effect?) and their type numbers |
| Evidence enough? | **No.** Only types 100, 101, 104 and 121 have been seen |
| Minimal sample | One layer per effect in ToonSquid's effects list, each with a non-default value |
| Inspect | All new effect types and keys |
| Class | **Unsupported**. **Needs investigation** |

### J. Text

| | |
|---|---|
| Today | Dropped (`XFL_TEXT`, reported) |
| In your files | 0 |
| Question | Colour, alignment, stroke, line spacing and box width keys. Whether the font must exist on the device |
| Evidence enough? | **Partly.** `t`, `fN`, `fS`, `tf` and `op` were seen on 15 layers |
| Minimal sample (Q2) | A red, centre-aligned, 2-line text with a stroke. A second text with a font not installed by default |
| Class | **Needs device/schema investigation** |

### K. Audio

| | |
|---|---|
| Today | Counted only (`XFL_MEDIA`) |
| In your files | 0 |
| Question | Trim and offset fields (Q9). Format conversion: Animate stores MP3 or ADPCM; ToonSquid samples use WAV |
| Evidence enough? | **Partly.** `res_audio_clips`, `Audio/<id>.wav`, the JSON sidecar, type 9 `aC` and timeline `iA` were seen |
| Minimal sample (Q9) | One clip trimmed at the start and shifted to frame 10 |
| Class | **Needs device/schema investigation** |

### L. Smaller items

| Item | Status | What's needed |
|---|---|---|
| **Frame labels → markers** | `ma` is always empty | Q7. Useful for FNF, where labels name the animations. Class: needs investigation |
| **Locked layers** | No key seen | Rest of Q8. Low impact |
| **Layer type 7** | Seen in Project_test, meaning unknown | Ask what `IMG_3705` frames 4–5 contain in the app. Not to be written until known |
| **Shape tweens** | No morph structure seen; type 1 `K` holds transforms only | Ask whether ToonSquid interpolates vector shapes. Class: unsupported |

## 3. Ranked unresolved questions

Ranked by impact on preserving **editable animation** in your files. Masks, text, audio, guides and folders do not occur in them.

| Rank | Question | Unblocks | Sample |
|---|---|---|---|
| 1 | `K` keyframe encoding: `t`, `f` origin, `tp`/`md`/`iC`/`oC`, `rot` units | Native tweens (52 + 6 tween keyframes) | A (extended Q10) |
| 2 | `lo.md` / `en` / `s` / `e` | Native Play Once, Boomerang and range (27 instances); far fewer drawings | B (Q6) |
| 3 | `K` on effect rows 100/101/104 | Native filter tweens; removes per-frame effect copies | C |
| 4 | Gradient fields: linear space, radial `t`/focal, strokes | 7 gradients in BF/GF shown in full colour | D (Q1) |
| 5 | Mask flags `MD.cl` / `hM` / `iv` and reach | Masks (loss today) | E (Q3) |
| 6 | Visibility on content layers | Instance `isVisible` | G |
| 7 | Group layer JSON; what type 7 is | Folders, groups | F (Q4) |
| 8 | Effect catalogue (tint/colour overlay) | Tint, advanced colour | I |
| 9 | Text keys | Text | J (Q2) |
| 10 | Markers (`ma`) | Frame labels | Q7 |
| 11 | Audio trim/offset | Sound | K (Q9) |
| 12 | Lock key; motion path feature | Lock, guides | Q8 rest, H |

## 4. Proposed B4 stages

Each stage keeps today's baked output as the fallback, adds tests on synthetic fixtures, and writes nothing that an app-made sample has not shown.

| Stage | Content | Needs from you |
|---|---|---|
| **B4.0** | Build a key-decoding harness: a script that diffs two app-made `.tsproj` files and prints every key that differs, with `K` records pretty-printed. No converter change | Nothing |
| **B4.1** | Decode samples A + B + C from files you make on the iPad. Write the decoded meanings into the matrix and formula doc, with the sample as evidence | Samples A, B, C |
| **B4.2** | Native transform tweens (A), behind a converter option, default off until a device check passes. Validator rules for `K` | B4.1 |
| **B4.3** | Native loop modes (B) | B4.1 |
| **B4.4** | Native effect keyframes (C) | B4.1 |
| **B4.5** | Device check of B4.2–B4.4 with a generated sample (as in B3.5). Then switch the default on for the parts that pass | iPad run |
| **B4.6** | Gradients (D), with sample Q1 | Sample D |
| Later | Masks, groups, instance visibility, tint, text, markers, audio: each only after its sample | Samples E–K |

## 5. What is not claimed

- Nothing in sections 2–3 has been implemented.
- Only the items marked "device-verified" were checked on an iPad (the B3.5 run). Every other "observed" key comes from app-made files, with its meaning unconfirmed.
- Real-file counts come from Boyfriend_But_Better, BF and GF only. Other users' files may weigh masks and text much higher.
