# tsproj-diff: compare two ToonSquid projects (Phase B4.0)

`scripts/tsproj-diff.ts` lists every difference between two `.tsproj` files: ZIP entries, SQLite tables, rows, and keys inside the JSON stored in those rows (including keyframe tracks). It is built to decode ToonSquid's format from **app-made** sample pairs: save a project, change one thing in the app, save again, and compare.

The tool is format-neutral. It knows only the container layout ToonBridge already relies on: a stored ZIP, SQLite databases, and JSON in text or blob cells. It **does not interpret** what any ToonSquid key means. It never modifies its inputs.

## Usage

```
npx tsx scripts/tsproj-diff.ts A.tsproj B.tsproj [options]
```

| Option | Meaning |
|---|---|
| `--match id` (default) | Pair rows by their id. Use for two saves of the **same** project |
| `--match name` | Pair rows by name when the ids differ (two separately made projects):<br>• layers by type + `Na` + occurrence<br>• drawings by owning layer + frame range + occurrence<br>• animation files by clip name<br>Ids inside values compare equal when they point to the same paired row |
| `--ignore KEY` | Ignore a JSON key everywhere (repeatable). Example: `--ignore LD --ignore lMD` hides save timestamps |
| `--epsilon N` | Numbers closer than `N` count as equal (default `0`, exact) |
| `--json` | One JSON document: `{a, b, options, differences[], summary, notes[]}` |
| `--max N` | Print at most `N` differences (default 2000). The summary always counts all of them |
| `--summary` | Print only the summary and notes |

Exit codes: **0** no differences, **1** differences found, **2** error (bad arguments, unreadable file).

From code: `diffTsproj(SQL, aBytes, bBytes, options)` returns `{differences, summary, notes}`, and `formatDiff(result)` renders it as text.

### Recommended workflow for A/B/C samples

1. In ToonSquid, make the base project and export it as `X_before.tsproj`.
2. Make **one** change (for example, add an Ease In Out keyframe) and export again as `X_after.tsproj`.
3. Run `npx tsx scripts/tsproj-diff.ts X_before.tsproj X_after.tsproj --ignore LD --ignore lMD`.

Exporting the same project twice keeps the ids, so `--match id` pairs every row exactly. If the second file was made separately, use `--match name`. Whether ToonSquid keeps ids when a project is duplicated is **not known**.

## Output format

Each difference is one line: a symbol (`+` added, `-` removed, `~` changed), then its location from outside in: `entry` › `table` › `row` › JSON path. The A and/or B values follow on the next lines.

- **Rows** are labelled with the layer type and `Na`, the clip `na`, or the drawing's frame range.
- **Id strings in values** are labelled with what they point to, using the label from the file the value comes from.
- **Keyframe tracks:** an array shaped `[name, object, name, object, …]` with unique names is shown keyed by name, so `K[pos].f[1]` instead of `K[8].f[1]`. This is presentation only.
- **Lists of plain values** (for example the layer order `lO`) are aligned, so one insertion shows as `lO[B 3]` added rather than every later index changing. `[A i]` is a position in A, `[B j]` a position in B.
- **Binary data** (textures, WAV, any non-UTF-8 cell) is shown only as `<binary N bytes, sha1 …>`.

## Example 1: synthetic, keyframe and effect changes

A copy of the B3 device-check sample (made by the pipeline) with three edits made by the test helper: one Time value changed, one track added, one blur radius changed.

```
$ npx tsx scripts/tsproj-diff.ts exA.tsproj exB.tsproj
~ entry 1CAE5F08-…/Animations/1650F4CD-….tsanim (clip "B3 device check") › table layers › row AFFC072A-… (type 4 "Counter 1-6") › data.K[ti].v[0]
    A: 6
    B: 3
+ entry 1CAE5F08-…/Animations/1650F4CD-….tsanim (clip "B3 device check") › table layers › row AFFC072A-… (type 4 "Counter 1-6") › data.K[op]
    B: {"t":0,"f":[0],"v":[0.5]}
~ entry 1CAE5F08-…/Animations/1650F4CD-….tsanim (clip "B3 device check") › table layers › row E3962275-… (type 100 "Gaussian Blur") › data.r
    A: 0
    B: 12
Summary: 1 added, 0 removed, 2 changed (4 entries, 183 rows compared)
```

(Ids shortened here with `…`; the tool prints them in full.)

## Example 2: real, two app-made saves of one project

`00_baseline.tsproj` (saved 2026-11-18) against a later save of the same project (2026-11-19), both made in ToonSquid. Excerpt from the 69 differences (152 lines):

```
Summary: 31 added, 30 removed, 8 changed (18 entries, 193 rows compared)

+ entry 5A2E2D73-…/Animations/C0D7978B-….tsanim (clip "Symbol 7")
    B: 36864 bytes
- entry …/Animations/D647D15B-….tsanim (clip "Scene 1") › table animationClip › row D647D15B-… (clip "Scene 1") › data.lO[A 7]
    A: "B3A8CB0A-4FFE-458E-A045-7BF4CF25CCD2" (layers: type 10 "Layer 7")
~ entry …/Animations/D647D15B-….tsanim (clip "Scene 1") › table layers › row 6086C0A0-… (type 10 "Layer 20") › data.Na
    A: "Layer 20"
    B: "Layer11"
~ entry 5A2E2D73-…/data › table meta_d › row me › value.mO
    A: 17
    B: 22
```

This shows the tool reports changes; it does not explain them. `mO` changing from 17 to 22, for example, is visible, but what `mO` means is not decided by the tool.

## Tests

`tests/tsproj-diff.test.ts` has 13 tests. The inputs are pipeline outputs from synthetic fixtures, edited copy-by-copy with sql.js. The tests cover:
- identity and deterministic output
- exact JSON paths
- keyframe tracks keyed by name
- added and removed rows
- an order-list insertion
- per-file labels
- binary cells and entries
- JSON sidecars
- a schema change
- `--ignore` and `--epsilon`
- `--match name` across all-new ids
- CLI exit codes and `--json`

One more test runs on two real app-made saves when `A2T_FIXTURES` contains `00_baseline.tsproj` and `00_baseline_later.tsproj`, and is skipped otherwise. It also checks that both files are byte-identical before and after the comparison.

## Limitations and unsupported comparisons

- **No meaning.** The tool reports *that* a key changed, never what it means. Meanings belong in the matrix only once a sample pair proves them.
- **Binary content is opaque.** `DVTX` textures, thumbnails, WAV audio and any non-UTF-8 cell are compared by length and SHA-1 only. There is no image or audio comparison, and nothing is decoded.
- **ZIP metadata is not compared**: timestamps, compression method, entry order, extra fields. Only entry names and contents are compared.
- **SQLite:** tables (schema SQL and rows) are compared. Indexes, views, triggers, page layout and free space are not. Rows in a table without a primary key or `id` column are paired by content, so a changed row there shows as one removal plus one addition.
- **id mode** needs the same project. With different ids, every entry path differs, and only "4 entries removed, 4 added" is reported. Use `--match name`.
- **name mode is heuristic:**
  - Layers with the same type and name are paired in order of appearance, so reordering them looks like changes.
  - A drawing moved to other frames shows as removed + added.
  - Many content layers share names such as "Shape 1", so pairing them depends on order.
- **Lists of objects** (for example path points with handles) are compared index by index. An insertion there shows as a run of changes. Lists of plain values are aligned, unless the differing middle part is very long (over 4 million comparison cells), in which case index by index is used and a note is printed.
- **Numbers** are compared after JSON parsing: `1` and `1.0` are equal, and integers beyond 2⁵³ lose precision. Exact by default.
- **Text vs JSON:** a value is treated as JSON only if it starts with `{` or `[` and parses. Anything else is compared as text.
- **Not covered:** the meaning of `K` easing records, and any rendering or visual comparison. Use the preview renderer and the iPad for those.
