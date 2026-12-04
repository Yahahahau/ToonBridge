// Phase B4.0: scripts/tsproj-diff.ts. Inputs are .tsproj files made by the ToonBridge pipeline from SYNTHETIC test
// fixtures, then edited copy-by-copy with sql.js to create known differences. Original files are never modified.
// Optional real-file test: two app-made saves of the same project (A2T_FIXTURES/00_baseline.tsproj and
// A2T_FIXTURES/00_baseline_later.tsproj); skipped when absent.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Database } from 'sql.js';
import { describe, expect, it } from 'vitest';
import { b3DeviceCheckXfl } from '../scripts/device/make-b3-device-check';
import { diffTsproj, formatDiff, type Difference } from '../scripts/tsproj-diff';
import { analyzeInput, convertAnalysis } from '../src/engine';
import { readZipTolerant } from '../src/engine/zip/reader';
import { writeZipStored } from '../src/engine/zip/writer';
import { nodeSql } from './helpers';

const SQL = await nodeSql();
const base = convertAnalysis(analyzeInput(b3DeviceCheckXfl(), 'b3.zip'), SQL).bytes;
const enc = new TextEncoder(), dec = new TextDecoder();
type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Copy of `bytes` with the .tsanim of clip `clip` edited by `fn` and/or zip entries changed. Never touches the input. */
function edit(bytes: Uint8Array, clip: string | null, fn?: (db: Database) => void, entries?: (m: Map<string, Uint8Array>) => void): Uint8Array {
  const zip = readZipTolerant(bytes.slice());
  const m = new Map(zip.entries);
  if (clip && fn) for (const [k, v] of m) {
    if (!k.endsWith('.tsanim')) continue;
    const db = new SQL.Database(v);
    const c = JSON.parse(dec.decode(db.exec('select data from animationClip')[0].values[0][0] as Uint8Array));
    if (c.na === clip) { fn(db); m.set(k, db.export()); }
    db.close();
  }
  entries?.(m);
  return writeZipStored([...m].map(([name, data]) => ({ name, data })));
}
const rowData = (db: Database, where: string): [string, J] => {
  const r = db.exec(`select id, data from layers where ${where} limit 1`)[0].values[0];
  return [r[0] as string, JSON.parse(dec.decode(r[1] as Uint8Array))];
};
const setData = (db: Database, id: string, d: J) => db.run('update layers set data=? where id=?', [enc.encode(JSON.stringify(d)), id]);
const loc = (d: Difference) => d.where.join(' › ');

describe('tsproj-diff (B4.0)', () => {
  it('a file compared with itself has no differences, and output is deterministic', () => {
    const r = diffTsproj(SQL, base, base.slice());
    expect(r.differences).toEqual([]);
    expect(r.summary.entriesCompared).toBe(4);
    expect(r.summary.rowsCompared).toBeGreaterThan(100);
    expect(formatDiff(diffTsproj(SQL, base, base))).toBe(formatDiff(r));
  });

  it('reports a changed JSON value at its exact path, with both values', () => {
    const b = edit(base, 'B3 device check', (db) => { const [id, d] = rowData(db, 'type=100'); d.r = 12.5; setData(db, id, d); });
    const r = diffTsproj(SQL, base, b);
    expect(r.differences).toHaveLength(1);
    const d = r.differences[0];
    expect(d.kind).toBe('changed');
    expect(loc(d)).toMatch(/^entry .*\.tsanim \(clip "B3 device check"\) › table layers › row [0-9A-F-]+ \(type 100 "Gaussian Blur"\) › data\.r$/);
    expect(d.a).toBe('0');
    expect(d.b).toBe('12.5');
  });

  it('shows keyframe tracks keyed by name: a changed and an added track', () => {
    const b = edit(base, 'B3 device check', (db) => {
      const [id, d] = rowData(db, "type=4 and data like '%\"ti\"%'");
      const K = d.K as unknown[];
      (K[1] as J).v = [99];
      K.push('op', { t: 0, f: [0], v: [0.5] });
      setData(db, id, d);
    });
    const r = diffTsproj(SQL, base, b);
    const paths = r.differences.map((d) => [d.kind, loc(d).split(' › ').at(-1), d.a, d.b]);
    expect(paths).toContainEqual(['changed', 'data.K[ti].v[0]', expect.any(String), '99']);
    expect(paths).toContainEqual(['added', 'data.K[op]', undefined, '{"t":0,"f":[0],"v":[0.5]}']);
    expect(r.notes.join(' ')).toMatch(/keyed by name/);
  });

  it('reports added and removed rows with their labels', () => {
    let removedId = '';
    const b = edit(base, 'B3 device check', (db) => {
      const [id] = rowData(db, "type=10 and data like '%HIDDEN%'");
      removedId = id;
      db.run('delete from layers where id=?', [id]);
      db.run('insert into layers (id, type, data) values (?,?,?)', ['00000000-0000-4000-8000-000000000001', 10, enc.encode(JSON.stringify({ Na: 'new layer', dr: [] }))]);
    });
    const r = diffTsproj(SQL, base, b);
    const rows = r.differences.filter((d) => loc(d).endsWith(')') && loc(d).includes('table layers › row'));
    expect(rows.map((d) => [d.kind, loc(d).split(' › ').at(-1)])).toEqual([
      ['added', 'row 00000000-0000-4000-8000-000000000001 (type 10 "new layer")'],
      ['removed', `row ${removedId} (type 10 "HIDDEN - should not show")`],
    ]);
  });

  it('an inserted id in an order list is one addition, not a cascade, and ids are labelled', () => {
    const b = edit(base, 'B3 device check', (db) => {
      const r = db.exec('select id, data from animationClip')[0].values[0];
      const c = JSON.parse(dec.decode(r[1] as Uint8Array));
      const hidden = rowData(db, "type=10 and data like '%HIDDEN%'")[0];  // last in lO
      c.lO.splice(2, 0, hidden);                     // a second reference inserted in the middle
      db.run('update animationClip set data=? where id=?', [enc.encode(JSON.stringify(c)), r[0] as string]);
    });
    const r = diffTsproj(SQL, base, b);
    expect(r.differences).toHaveLength(1);
    expect(r.differences[0].kind).toBe('added');
    expect(loc(r.differences[0])).toMatch(/data\.lO\[B 2\]$/);
    expect(r.differences[0].b).toMatch(/\(layers: type 10 "HIDDEN - should not show"\)$/);
  });

  it('ids are labelled from their own file (a layer renamed in B keeps its A name on the A side)', () => {
    const b = edit(base, 'B3 device check', (db) => {
      const [id, d] = rowData(db, "type=10 and data like '%HIDDEN%'");
      d.Na = 'renamed'; setData(db, id, d);
      const r = db.exec('select id, data from animationClip')[0].values[0];
      const c = JSON.parse(dec.decode(r[1] as Uint8Array));
      c.lO = c.lO.filter((x: string) => x !== id);
      db.run('update animationClip set data=? where id=?', [enc.encode(JSON.stringify(c)), r[0] as string]);
    });
    const r = diffTsproj(SQL, base, b);
    const removed = r.differences.find((d) => d.kind === 'removed')!;
    expect(loc(removed)).toMatch(/data\.lO\[A \d+\]$/);
    expect(removed.a).toMatch(/\(layers: type 10 "HIDDEN - should not show"\)$/);
    expect(r.differences.find((d) => loc(d).endsWith('data.Na'))).toMatchObject({ a: '"HIDDEN - should not show"', b: '"renamed"' });
  });

  it('binary cells and entries are compared by length and SHA-1, never printed', () => {
    const secret = new Uint8Array([0, 1, 2, 3, 0xff, 0xfe, 0x00, 0x41]);
    const b = edit(base, 'B3 device check', (db) => { const [id] = rowData(db, 'type=1'); db.run('update layers set data=? where id=?', [secret, id]); },
      (m) => { m.set('extra/texture.bin', new Uint8Array([9, 8, 7, 0, 1])); });
    const c = edit(b, null, undefined, (m) => { m.set('extra/texture.bin', new Uint8Array([9, 8, 7, 0, 2])); });
    const r1 = diffTsproj(SQL, base, b);
    const cell = r1.differences.find((d) => d.kind === 'changed')!;
    expect(cell.b).toMatch(/^<binary 8 bytes, sha1 [0-9a-f]{12}>$/);
    expect(r1.differences.find((d) => d.kind === 'added')!.where[0]).toBe('entry extra/texture.bin');
    const r2 = diffTsproj(SQL, b, c);
    expect(r2.differences).toHaveLength(1);
    expect(r2.differences[0].a).toMatch(/^<binary 5 bytes, sha1 /);
    expect(r2.differences[0].b).toMatch(/^<binary 5 bytes, sha1 /);
    expect(formatDiff(r2)).not.toMatch(/[\u0000-\u0008]/);
    expect(r2.notes.join(' ')).toMatch(/SHA-1 only/);
  });

  it('non-SQLite JSON entries (e.g. audio sidecars) are diffed by key', () => {
    const side = (du: number) => enc.encode(JSON.stringify({ id: 'X', du, sR: 44100 }));
    const a = edit(base, null, undefined, (m) => m.set('P/Audio/X.json', side(1.5)));
    const b = edit(base, null, undefined, (m) => m.set('P/Audio/X.json', side(2)));
    const r = diffTsproj(SQL, a, b);
    expect(r.differences.map((d) => [loc(d), d.a, d.b])).toEqual([['entry P/Audio/X.json › content.du', '1.5', '2']]);
  });

  it('reports a table schema change', () => {
    const b = edit(base, 'B3 device check', (db) => db.run('alter table layers add column extra text'));
    const r = diffTsproj(SQL, base, b);
    const s = r.differences.find((d) => d.where.at(-1) === 'schema')!;
    expect(s.kind).toBe('changed');
    expect(s.b).toMatch(/extra text/);
  });

  it('--ignore and --epsilon options', () => {
    const b = edit(base, 'B3 device check', (db) => { const [id, d] = rowData(db, 'type=100'); d.r = 1e-9; d.LD = '2000-01-01T00:00:00Z'; setData(db, id, d); });
    expect(diffTsproj(SQL, base, b).differences).toHaveLength(2);
    expect(diffTsproj(SQL, base, b, { ignoreKeys: ['LD'] }).differences).toHaveLength(1);
    expect(diffTsproj(SQL, base, b, { ignoreKeys: ['LD'], epsilon: 1e-6 }).differences).toHaveLength(0);
  });

  it('--match name pairs two projects whose ids all differ', () => {
    // Same synthetic scene, one extra space in the XFL: the converter derives ids from the source hash, so every id changes.
    const xfl = readZipTolerant(b3DeviceCheckXfl()).entries;
    const doc = dec.decode(xfl.get('DOMDocument.xml')!).replace('<timelines>', '<timelines> ');
    const other = convertAnalysis(analyzeInput(writeZipStored([...xfl].map(([name, data]) => ({ name, data: name === 'DOMDocument.xml' ? enc.encode(doc) : data }))), 'b3.zip'), SQL).bytes;
    const byId = diffTsproj(SQL, base, other);
    // id mode: the project folder and every .tsanim path are ids, so all 4 entries show as removed + added
    expect([byId.summary.added, byId.summary.removed, byId.summary.changed]).toEqual([4, 4, 0]);
    const byName = diffTsproj(SQL, base, other, { match: 'name' });
    expect(byName.differences).toEqual([]);
    // …and a real change still shows up in name mode
    const changed = edit(other, 'B3 device check', (db) => { const [id, d] = rowData(db, 'type=100'); d.r = 7; setData(db, id, d); });
    const r = diffTsproj(SQL, base, changed, { match: 'name' });
    expect(r.differences.map((d) => [loc(d).replace(/^entry [^ ]+/, 'entry'), d.a, d.b])).toEqual([[expect.stringMatching(/› row layer:type 100 "Gaussian Blur" › data\.r$/), '0', '7']]);
  });

  it('CLI: exit 0 when equal, 1 when different, 2 on bad input; --json is valid JSON', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tsdiff-'));
    const fa = join(dir, 'a.tsproj'), fb = join(dir, 'b.tsproj');
    writeFileSync(fa, base);
    writeFileSync(fb, edit(base, 'B3 device check', (db) => { const [id, d] = rowData(db, 'type=100'); d.r = 3; setData(db, id, d); }));
    const run = (...args: string[]) => spawnSync('npx', ['tsx', 'scripts/tsproj-diff.ts', ...args], { encoding: 'utf8' });
    expect(run(fa, fa).status).toBe(0);
    const diff = run(fa, fb, '--json');
    expect(diff.status).toBe(1);
    expect(JSON.parse(diff.stdout).summary.changed).toBe(1);
    expect(run(fa).status).toBe(2);
    expect(run(fa, join(dir, 'missing.tsproj')).status).toBe(2);
  }, 60_000);
});

const FX = process.env.A2T_FIXTURES;
const early = FX && join(FX, '00_baseline.tsproj'), late = FX && join(FX, '00_baseline_later.tsproj');
describe.skipIf(!early || !late || !existsSync(early) || !existsSync(late))('tsproj-diff on two app-made saves of one project', () => {
  it('finds the clip added later and the layer order changes, without touching the files', () => {
    const a = new Uint8Array(readFileSync(early!)), b = new Uint8Array(readFileSync(late!));
    const h = (x: Uint8Array) => createHash('sha1').update(x).digest('hex');
    const before = [h(a), h(b)];
    const r = diffTsproj(SQL, a, b);
    expect(r.differences.some((d) => d.kind === 'added' && /\(clip "Symbol 7"\)$/.test(d.where[0]))).toBe(true);
    expect(r.differences.some((d) => d.kind === 'removed' && /data\.lO\[A \d+\]$/.test(loc(d)) && /"Layer 7"/.test(d.a ?? ''))).toBe(true);
    expect([h(a), h(b), h(readFileSync(early!)), h(readFileSync(late!))]).toEqual([...before, ...before]);
  });
});
