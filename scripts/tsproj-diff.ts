// Phase B4.0: compare two ToonSquid .tsproj files, entry by entry, row by row, key by key.
//
//   npx tsx scripts/tsproj-diff.ts A.tsproj B.tsproj [options]
//
//   --match id|name   How rows of the `layers` table are paired (default id).
//                     id:   by the row id (use for two saves of the SAME project).
//                     name: by layer type + Na + occurrence; drawings by owning layer + frame range + occurrence;
//                           animation files by clip name. Use when the ids differ (e.g. two separately made samples).
//   --ignore KEY      Ignore a JSON key wherever it appears (repeatable), e.g. --ignore LD.
//   --epsilon N       Treat numbers closer than N as equal (default 0 = exact).
//   --json            Machine-readable output (one JSON document).
//   --max N           Print at most N differences (default 2000; the summary always counts all).
//   --summary         Print only the summary.
//
// Exit code: 0 = no differences, 1 = differences, 2 = error.
//
// The tool is format-neutral. It knows only the container layout that ToonBridge already relies on (stored ZIP;
// SQLite databases; JSON stored in text or blob cells). It does not interpret what any ToonSquid key means. The only
// presentation rules are generic and stated in the output: an array of the form [string, object, string, object, …] with
// unique strings is shown keyed by those strings (e.g. K[pos]); a string equal to a row id is annotated with that row's
// label. Bytes that are not text/JSON are never printed: only their length and SHA-1 are compared.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Database, SqlJsStatic } from 'sql.js';
import { readZipTolerant } from '../src/engine/zip/reader';

export type DiffKind = 'added' | 'removed' | 'changed';
export interface Difference {
  kind: DiffKind;
  /** Location, outermost first: zip entry, table, row, JSON path. */
  where: string[];
  /** Value in A / in B, already rendered for display (never raw binary). */
  a?: string;
  b?: string;
}
export interface DiffOptions { match?: 'id' | 'name'; ignoreKeys?: string[]; epsilon?: number; }
export interface DiffResult {
  differences: Difference[];
  summary: { added: number; removed: number; changed: number; entriesCompared: number; rowsCompared: number };
  notes: string[];
}

/** Id → human label, separately for file A and file B. */
type Labels = { a: (s: string) => string; b: (s: string) => string };
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
const SQLITE_MAGIC = 'SQLite format 3\u0000';
const sha1 = (b: Uint8Array) => createHash('sha1').update(b).digest('hex');
const bin = (b: Uint8Array) => `<binary ${b.length} bytes, sha1 ${sha1(b).slice(0, 12)}>`;
const isSqlite = (b: Uint8Array) => b.length >= 16 && new TextDecoder().decode(b.subarray(0, 16)) === SQLITE_MAGIC;
const utf8 = new TextDecoder('utf-8', { fatal: true });

/** A cell or file decoded as JSON, text, or opaque binary. */
type Decoded = { t: 'json'; v: Json } | { t: 'text'; v: string } | { t: 'bin'; v: Uint8Array } | { t: 'num'; v: number } | { t: 'null' };
function decode(v: unknown): Decoded {
  if (v === null || v === undefined) return { t: 'null' };
  if (typeof v === 'number' || typeof v === 'bigint') return { t: 'num', v: Number(v) };
  let s: string;
  if (typeof v === 'string') s = v;
  else {
    const b = v as Uint8Array;
    try { s = utf8.decode(b); } catch { return { t: 'bin', v: b }; }
    if (/[\u0000-\u0008\u000e-\u001f]/.test(s)) return { t: 'bin', v: b };
  }
  const tr = s.trim();
  if (tr.startsWith('{') || tr.startsWith('[')) { try { return { t: 'json', v: JSON.parse(s) as Json }; } catch { /* plain text */ } }
  return { t: 'text', v: s };
}
const show = (d: Decoded, max = 160): string => {
  switch (d.t) {
    case 'null': return 'NULL';
    case 'num': return String(d.v);
    case 'bin': return bin(d.v);
    case 'text': return JSON.stringify(d.v.length > max ? d.v.slice(0, max) + '…' : d.v);
    case 'json': { const s = JSON.stringify(d.v); return s.length > max ? s.slice(0, max) + `… (${s.length} chars)` : s; }
  }
};
const showJson = (v: Json | undefined, max = 160) => (v === undefined ? '(absent)' : show({ t: 'json', v } as Decoded, max));

// ---------------------------------------------------------------------------------------------------------------
interface Row { key: string; label: string; cells: Record<string, unknown> }
interface Table { sql: string; rows: Map<string, Row>; keyCol: string | null }
interface Db { tables: Map<string, Table>; ids: Map<string, string> }

function readDb(SQL: SqlJsStatic, bytes: Uint8Array): Db {
  const db: Database = new SQL.Database(bytes);
  try {
    const tables = new Map<string, Table>();
    const ids = new Map<string, string>();
    const meta = db.exec("select name, sql from sqlite_master where type='table' order by name")[0]?.values ?? [];
    for (const [name, sql] of meta) {
      const tn = name as string;
      const cols = (db.exec(`pragma table_info("${tn.replace(/"/g, '""')}")`)[0]?.values ?? []).map((r) => ({ name: r[1] as string, pk: r[5] as number }));
      const keyCol = cols.find((c) => c.pk === 1)?.name ?? (cols.some((c) => c.name === 'id') ? 'id' : null);
      const res = db.exec(`select * from "${tn.replace(/"/g, '""')}"`)[0];
      const rows = new Map<string, Row>();
      const seen = new Map<string, number>();
      for (const r of res?.values ?? []) {
        const cells: Record<string, unknown> = {};
        res!.columns.forEach((c, i) => (cells[c] = r[i]));
        // Rows without a key column are identified by their content (a changed row then shows as removed + added).
        let key = keyCol ? String(cells[keyCol]) : 'content:' + sha1(new TextEncoder().encode(JSON.stringify(r, (_k, v) => (v instanceof Uint8Array ? sha1(v) : v)))).slice(0, 12);
        const n = seen.get(key) ?? 0; seen.set(key, n + 1);
        if (n) key += `#${n + 1}`;
        rows.set(key, { key, label: '', cells });
      }
      tables.set(tn, { sql: sql as string, rows, keyCol });
    }
    // Human labels (presentation only): type and Na of a layer, s–e of a drawing, na of a clip.
    for (const [tn, t] of tables) for (const row of t.rows.values()) {
      const d = row.cells.data !== undefined ? decode(row.cells.data) : null;
      const j = d?.t === 'json' && d.v && typeof d.v === 'object' && !Array.isArray(d.v) ? (d.v as Record<string, Json>) : null;
      const parts: string[] = [];
      if (row.cells.type !== undefined) parts.push(`type ${row.cells.type}`);
      if (j?.Na !== undefined) parts.push(JSON.stringify(j.Na));
      if (j?.na !== undefined) parts.push(`clip ${JSON.stringify(j.na)}`);
      if (tn === 'drawings' && j && typeof j.s === 'number') parts.push(`frames ${j.s}–${j.e}`);
      row.label = parts.join(' ');
      if (t.keyCol && row.label) ids.set(String(row.cells[t.keyCol]), `${tn}: ${row.label}`);
    }
    return { tables, ids };
  } finally { db.close(); }
}

/** --match name: re-key rows by stable human properties instead of ids. */
function rekeyByName(db: Db): Map<string, string> {
  const idToKey = new Map<string, string>();
  const layers = db.tables.get('layers');
  if (layers) {
    const n = new Map<string, number>(); const out = new Map<string, Row>();
    for (const row of layers.rows.values()) {
      const base = `layer:${row.label || row.key}`;
      const i = (n.get(base) ?? 0) + 1; n.set(base, i);
      const key = i > 1 ? `${base}#${i}` : base;
      idToKey.set(row.key, key); out.set(key, { ...row, key });
    }
    layers.rows = out;
  }
  const drawings = db.tables.get('drawings');
  if (drawings && layers) {
    const owner = new Map<string, string>();
    for (const row of layers.rows.values()) {
      const d = decode(row.cells.data);
      const dr = d.t === 'json' && d.v && typeof d.v === 'object' && !Array.isArray(d.v) ? (d.v as Record<string, Json>).dr : undefined;
      if (Array.isArray(dr)) for (const id of dr) owner.set(String(id), row.key);
    }
    const n = new Map<string, number>(); const out = new Map<string, Row>();
    for (const row of drawings.rows.values()) {
      const base = `drawing:${owner.get(row.key) ?? '?'}:${row.label}`;
      const i = (n.get(base) ?? 0) + 1; n.set(base, i);
      const key = i > 1 ? `${base}#${i}` : base;
      idToKey.set(row.key, key); out.set(key, { ...row, key });
    }
    drawings.rows = out;
  }
  return idToKey;
}

// ---------------------------------------------------------------------------------------------------------------
class Differ {
  out: Difference[] = [];
  notes = new Set<string>();
  rows = 0;
  constructor(private o: Required<DiffOptions>) {}
  push(kind: DiffKind, where: string[], a?: string, b?: string) { this.out.push({ kind, where, a, b }); }

  /** Generic keyed-pair view: [str, v, str, v, …] with unique strings. Presentation only. */
  private pairs(v: Json[], norm: (s: string) => string): Map<string, Json> | null {
    if (v.length < 2 || v.length % 2) return null;
    const m = new Map<string, Json>();
    for (let i = 0; i < v.length; i += 2) {
      const val = v[i + 1];
      if (typeof v[i] !== 'string' || val === null || typeof val !== 'object') return null;
      const k = norm(v[i] as string);
      if (m.has(k)) return null;
      m.set(k, val);
    }
    return m;
  }

  json(a: Json | undefined, b: Json | undefined, where: string[], norm: (s: string) => string, label: Labels) {
    if (a === undefined && b === undefined) return;
    if (a === undefined) return this.push('added', where, undefined, this.annot(b, label.b));
    if (b === undefined) return this.push('removed', where, this.annot(a, label.a));
    if (typeof a === 'number' && typeof b === 'number') {
      if (a === b || (this.o.epsilon > 0 && Math.abs(a - b) <= this.o.epsilon)) return;
      return this.push('changed', where, String(a), String(b));
    }
    if (typeof a === 'string' && typeof b === 'string') {
      if (norm(a) === norm(b)) return;
      return this.push('changed', where, this.annot(a, label.a), this.annot(b, label.b));
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      const pa = this.pairs(a, norm), pb = this.pairs(b, norm);
      if (pa && pb) {
        this.notes.add('Arrays of the form [name, object, name, object, …] are shown keyed by name, e.g. K[pos].');
        for (const k of new Set([...pa.keys(), ...pb.keys()])) this.json(pa.get(k), pb.get(k), [...where.slice(0, -1), `${where.at(-1)}[${k}]`], norm, label);
        return;
      }
      const prim = (x: Json[]) => x.every((e) => e === null || typeof e !== 'object');
      if (prim(a) && prim(b)) return this.sequence(a, b, where, norm, label);
      for (let i = 0; i < Math.max(a.length, b.length); i++) this.json(a[i], b[i], [...where.slice(0, -1), `${where.at(-1)}[${i}]`], norm, label);
      return;
    }
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
      // Object keys that are ids (e.g. a map keyed by clip id) are paired through the same normalisation as values.
      const ka = new Map(Object.keys(a).map((k) => [norm(k), k])), kb = new Map(Object.keys(b).map((k) => [norm(k), k]));
      for (const k of [...new Set([...ka.keys(), ...kb.keys()])].sort()) {
        if (this.o.ignoreKeys.includes(k)) continue;
        const oa = ka.get(k), ob = kb.get(k);
        this.json(oa === undefined ? undefined : a[oa], ob === undefined ? undefined : b[ob], [...where.slice(0, -1), `${where.at(-1)}.${k}`], norm, label);
      }
      return;
    }
    if (JSON.stringify(a) !== JSON.stringify(b)) this.push('changed', where, this.annot(a, label.a), this.annot(b, label.b));
  }
  /**
   * Lists of plain values (e.g. id order lists): aligned with a longest-common-subsequence match, so one inserted
   * item shows as one insertion instead of every later index changing. Same-position replacements show as changes.
   */
  private sequence(a: Json[], b: Json[], where: string[], norm: (s: string) => string, label: Labels) {
    const key = (v: Json) => (typeof v === 'string' ? 's:' + norm(v) : JSON.stringify(v));
    const eq = (x: Json, y: Json) => key(x) === key(y) || (typeof x === 'number' && typeof y === 'number' && this.o.epsilon > 0 && Math.abs(x - y) <= this.o.epsilon);
    // Common prefix / suffix are equal by definition; only the middle needs aligning.
    let p0 = 0;
    while (p0 < a.length && p0 < b.length && eq(a[p0], b[p0])) p0++;
    let q = 0;
    while (q < a.length - p0 && q < b.length - p0 && eq(a[a.length - 1 - q], b[b.length - 1 - q])) q++;
    const n = a.length - p0 - q, m = b.length - p0 - q;
    if (!n && !m) return;
    if (n * m > 4_000_000) {                     // too large to align: compare by index (stated in the notes)
      this.notes.add('Very long lists that differ in the middle are compared index by index (an insertion there shows as a run of changes).');
      for (let i = p0; i < Math.max(a.length, b.length) - q; i++) this.json(a[i], b[i], [...where.slice(0, -1), `${where.at(-1)}[${i}]`], norm, label);
      return;
    }
    a = a.slice(p0, p0 + n); b = b.slice(p0, p0 + m);
    const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = eq(a[i], b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const at = (i: number, side: 'A' | 'B') => [...where.slice(0, -1), `${where.at(-1)}[${side} ${i + p0}]`];
    let i = 0, j = 0;
    const del: number[] = [], ins: number[] = [];
    const flush = () => {
      const k = Math.min(del.length, ins.length);
      for (let x = 0; x < k; x++) this.push('changed', [...where.slice(0, -1), del[x] === ins[x] ? `${where.at(-1)}[${del[x] + p0}]` : `${where.at(-1)}[A ${del[x] + p0} → B ${ins[x] + p0}]`], this.annot(a[del[x]], label.a), this.annot(b[ins[x]], label.b));
      for (const d of del.slice(k)) this.push('removed', at(d, 'A'), this.annot(a[d], label.a));
      for (const d of ins.slice(k)) this.push('added', at(d, 'B'), undefined, this.annot(b[d], label.b));
      del.length = 0; ins.length = 0;
    };
    while (i < n || j < m) {
      if (i < n && j < m && eq(a[i], b[j])) { flush(); i++; j++; }
      else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) ins.push(j++);
      else del.push(i++);
    }
    flush();
  }

  private annot(v: Json | undefined, label: (s: string) => string): string {
    if (typeof v === 'string') { const l = label(v); return l ? `${JSON.stringify(v)} (${l})` : JSON.stringify(v); }
    return showJson(v);
  }

  value(a: unknown, b: unknown, where: string[], norm: (s: string) => string, label: Labels) {
    const da = decode(a), db = decode(b);
    if (da.t === 'json' && db.t === 'json') return this.json(da.v, db.v, [...where.slice(0, -1), where.at(-1)!], norm, label);
    if (da.t === 'bin' || db.t === 'bin') {
      this.notes.add('Binary values are compared by length and SHA-1 only; their bytes are never shown or decoded.');
      if (da.t === 'bin' && db.t === 'bin' && sha1(da.v) === sha1(db.v)) return;
      return this.push('changed', where, show(da), show(db));
    }
    if (da.t === db.t && JSON.stringify(da) === JSON.stringify(db)) return;
    if (da.t === 'text' && db.t === 'text' && norm(da.v) === norm(db.v)) return;
    if (da.t === 'num' && db.t === 'num' && this.o.epsilon > 0 && Math.abs(da.v - db.v) <= this.o.epsilon) return;
    this.push('changed', where, show(da), show(db));
  }

  database(A: Db, B: Db, entry: string[], norm: (s: string) => string, label: Labels) {
    for (const tn of [...new Set([...A.tables.keys(), ...B.tables.keys()])].sort()) {
      const ta = A.tables.get(tn), tb = B.tables.get(tn), w = [...entry, `table ${tn}`];
      if (!ta) { this.push('added', w, undefined, `table with ${tb!.rows.size} rows`); continue; }
      if (!tb) { this.push('removed', w, `table with ${ta.rows.size} rows`); continue; }
      if (ta.sql !== tb.sql) this.push('changed', [...w, 'schema'], ta.sql, tb.sql);
      for (const k of [...new Set([...ta.rows.keys(), ...tb.rows.keys()])].sort()) {
        const ra = ta.rows.get(k), rb = tb.rows.get(k);
        const rw = [...w, `row ${k}${(ra ?? rb)!.label && !k.includes((ra ?? rb)!.label) ? ` (${(ra ?? rb)!.label})` : ''}`];
        this.rows++;
        if (!ra) { this.push('added', rw, undefined, this.rowSummary(rb!)); continue; }
        if (!rb) { this.push('removed', rw, this.rowSummary(ra)); continue; }
        for (const c of [...new Set([...Object.keys(ra.cells), ...Object.keys(rb.cells)])]) {
          if (c === ta.keyCol && this.o.match === 'name') continue;   // ids differ by design in name mode
          this.value(ra.cells[c], rb.cells[c], [...rw, c], norm, label);
        }
      }
    }
  }
  private rowSummary(r: Row): string {
    return Object.entries(r.cells).map(([c, v]) => `${c}=${show(decode(v), 80)}`).join(' ');
  }
}

/** Name of the animation clip held by a .tsanim database (its animationClip row's `na`), if any. */
function clipNameOf(x: Db | undefined): string | null {
  const r = x?.tables.get('animationClip')?.rows.values().next().value as Row | undefined;
  const dd = r ? decode(r.cells.data) : null;
  return dd?.t === 'json' && dd.v && typeof dd.v === 'object' && !Array.isArray(dd.v) && (dd.v as Record<string, Json>).na !== undefined ? String((dd.v as Record<string, Json>).na) : null;
}

// ---------------------------------------------------------------------------------------------------------------
export function diffTsproj(SQL: SqlJsStatic, aBytes: Uint8Array, bBytes: Uint8Array, opts: DiffOptions = {}): DiffResult {
  const o: Required<DiffOptions> = { match: opts.match ?? 'id', ignoreKeys: opts.ignoreKeys ?? [], epsilon: opts.epsilon ?? 0 };
  const d = new Differ(o);
  const za = readZipTolerant(aBytes), zb = readZipTolerant(bBytes);
  for (const w of [...(za.warnings ?? []), ...(zb.warnings ?? [])]) d.notes.add(`ZIP: ${w}`);
  const files = (z: typeof za) => new Map([...z.entries].filter(([k]) => !k.endsWith('/')));
  const fa = files(za), fb = files(zb);

  // Pre-read every SQLite entry: ids for labels, and (name mode) clip names to pair animation files.
  const dbs = (m: Map<string, Uint8Array>) => new Map([...m].filter(([, v]) => isSqlite(v)).map(([k, v]) => [k, readDb(SQL, v)] as const));
  const da = dbs(fa), dbb = dbs(fb);
  // Ids in a value are labelled from the file the value comes from (a layer may be renamed between A and B).
  const labelsOf = (m: Map<string, Db>) => { const l = new Map<string, string>(); for (const x of m.values()) for (const [id, v] of x.ids) l.set(id, v); return (s: string) => l.get(s) ?? ''; };
  const label: Labels = { a: labelsOf(da), b: labelsOf(dbb) };

  let norm = (s: string) => s;
  const pathKey = new Map<string, string>([...fa.keys(), ...fb.keys()].map((k) => [k, k]));
  if (o.match === 'name') {
    const idKeyA = new Map<string, string>(), idKeyB = new Map<string, string>();
    for (const x of da.values()) for (const [k, v] of rekeyByName(x)) idKeyA.set(k, v);
    for (const x of dbb.values()) for (const [k, v] of rekeyByName(x)) idKeyB.set(k, v);
    // Clip ids -> clip name, project folder id -> <project>; then re-key every row whose key is such an id.
    for (const [m, dmap, idKey] of [[fa, da, idKeyA], [fb, dbb, idKeyB]] as const) {
      for (const k of m.keys()) { const root = k.split('/')[0]; if (k.includes('/') && /^[0-9A-F-]{36}$/i.test(root)) idKey.set(root, '<project>'); }
      for (const x of dmap.values()) {
        const row = x.tables.get('animationClip')?.rows.values().next().value as Row | undefined;
        const n = clipNameOf(x);
        if (row && n !== null) idKey.set(row.key, `clip "${n}"`);
      }
      for (const x of dmap.values()) for (const t of x.tables.values()) {
        const out = new Map<string, Row>();
        for (const row of t.rows.values()) { const nk = idKey.get(row.key) ?? row.key; out.set(nk, { ...row, key: nk }); }
        t.rows = out;
      }
    }
    // Pair animation files by clip name and the project folder by position; ids inside values compare by their name key.
    const renamed = (m: Map<string, Uint8Array>, dmap: Map<string, Db>) => {
      for (const k of m.keys()) {
        const n = clipNameOf(dmap.get(k));
        const base = k.replace(/^[^/]+\//, '<project>/');
        pathKey.set(k, n ? base.replace(/[^/]+\.tsanim$/, `clip "${n}".tsanim`) : base);
      }
    };
    renamed(fa, da); renamed(fb, dbb);
    const both = new Map([...idKeyA, ...idKeyB]);
    norm = (s: string) => both.get(s) ?? s;
    d.notes.add('Match mode "name": layers are paired by type + Na + occurrence, drawings by owning layer + frame range + occurrence, animation files by clip name. Ids inside values compare equal when they point to the same paired row.');
  } else d.notes.add('Match mode "id": rows are paired by their id. Two separately made projects have different ids; use --match name for those.');

  const byKey = (m: Map<string, Uint8Array>) => new Map([...m].map(([k, v]) => [pathKey.get(k)!, { path: k, bytes: v }] as const));
  const ka = byKey(fa), kb = byKey(fb);
  let entries = 0;
  for (const k of [...new Set([...ka.keys(), ...kb.keys()])].sort()) {
    const ea = ka.get(k), eb = kb.get(k);
    const cn = clipNameOf(da.get(ea?.path ?? '') ?? dbb.get(eb?.path ?? ''));
    const w = [`entry ${k}${cn && !k.includes(`clip "${cn}"`) ? ` (clip "${cn}")` : ''}`];
    entries++;
    if (!ea) { d.push('added', w, undefined, eb!.bytes.length + ' bytes'); continue; }
    if (!eb) { d.push('removed', w, ea.bytes.length + ' bytes'); continue; }
    const sa = da.get(ea.path), sb = dbb.get(eb.path);
    if (sa && sb) d.database(sa, sb, w, norm, label);
    else if (sa || sb) d.push('changed', w, sa ? 'SQLite database' : show(decode(ea.bytes)), sb ? 'SQLite database' : show(decode(eb.bytes)));
    else d.value(ea.bytes, eb.bytes, [...w, 'content'], norm, label);
  }
  const s = { added: 0, removed: 0, changed: 0, entriesCompared: entries, rowsCompared: d.rows };
  for (const x of d.out) s[x.kind]++;
  return { differences: d.out, summary: s, notes: [...d.notes] };
}

export function formatDiff(r: DiffResult, max = 2000, summaryOnly = false): string {
  const sym = { added: '+', removed: '-', changed: '~' } as const;
  const lines: string[] = [];
  if (!summaryOnly) {
    for (const x of r.differences.slice(0, max)) {
      const loc = x.where.join(' › ');
      lines.push(x.kind === 'changed' ? `${sym[x.kind]} ${loc}\n    A: ${x.a}\n    B: ${x.b}` : `${sym[x.kind]} ${loc}\n    ${x.kind === 'added' ? 'B' : 'A'}: ${x.kind === 'added' ? x.b : x.a}`);
    }
    if (r.differences.length > max) lines.push(`… ${r.differences.length - max} more differences not printed (use --max or --json)`);
  }
  const s = r.summary;
  lines.push(`Summary: ${s.added} added, ${s.removed} removed, ${s.changed} changed (${s.entriesCompared} entries, ${s.rowsCompared} rows compared)`);
  for (const n of r.notes) lines.push(`Note: ${n}`);
  return lines.join('\n');
}

// ---------------------------------------------------------------------------------------------------------------
if (process.argv[1]?.endsWith('tsproj-diff.ts')) {
  const args = process.argv.slice(2);
  const opts: DiffOptions = { ignoreKeys: [] };
  const files: string[] = [];
  let json = false, max = 2000, summary = false;
  try {
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '--match') { const v = args[++i]; if (v !== 'id' && v !== 'name') throw new Error('--match must be id or name'); opts.match = v; }
      else if (a === '--ignore') opts.ignoreKeys!.push(args[++i]);
      else if (a === '--epsilon') { opts.epsilon = Number(args[++i]); if (!(opts.epsilon! >= 0)) throw new Error('--epsilon needs a number >= 0'); }
      else if (a === '--json') json = true;
      else if (a === '--summary') summary = true;
      else if (a === '--max') max = Number(args[++i]);
      else if (a.startsWith('--')) throw new Error(`unknown option ${a}`);
      else files.push(a);
    }
    if (files.length !== 2) throw new Error('usage: npx tsx scripts/tsproj-diff.ts A.tsproj B.tsproj [--match id|name] [--ignore KEY] [--epsilon N] [--json] [--max N] [--summary]');
    const { nodeSql } = await import('../tests/helpers');
    const r = diffTsproj(await nodeSql(), new Uint8Array(readFileSync(files[0])), new Uint8Array(readFileSync(files[1])), opts);
    console.log(json ? JSON.stringify({ a: files[0], b: files[1], options: opts, ...r }, null, 2) : `A: ${files[0]}\nB: ${files[1]}\n` + formatDiff(r, max, summary));
    process.exitCode = r.differences.length ? 1 : 0;
  } catch (e) {
    console.error(`tsproj-diff: ${(e as Error).message}`);
    process.exitCode = 2;
  }
}
