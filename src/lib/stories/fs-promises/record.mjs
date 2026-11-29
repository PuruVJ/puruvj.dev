// @ts-nocheck
// runs every version of the post's program, with its file there, missing, broken, and its output locked.
// writes runs.json. node src/lib/stories/fs-promises/record.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const post = fs.readFileSync(new URL('../../../content/blog/2021-01-11-fs-promises/+doc.svx', import.meta.url), 'utf8');
const code = [...post.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[2].trimEnd());
const fixed = fs.readFileSync(new URL('fixed.txt', import.meta.url), 'utf8');
const versions = { callbacks: [1, 'cjs'], promise: [6, 'cjs'], promisify: [8, 'cjs'], fsp: [9, 'cjs'], es: [13, 'mjs'], tla: [14, 'mjs'], awaited: [fixed, 'mjs'] };
const cases = {
	'file there': (d) => fs.writeFileSync(join(d, 'user-data.json'), '{"username":"puru","password":"hunter2"}'),
	'file missing': () => {},
	'broken json': (d) => fs.writeFileSync(join(d, 'user-data.json'), '{"username":'),
	'output locked': (d) => { cases['file there'](d); fs.writeFileSync(join(d, 'user-data-final.json'), '', { mode: 0o444 }); },
};
// the post does not say what encrypt is. this is one
const enc = (m) => (m === 'cjs' ? "const { scryptSync } = require('crypto');" : "import { scryptSync } from 'crypto';") + "\nconst encrypt = (p) => scryptSync(p, 'salt', 8).toString('hex');\n";
// says so when the catch at the bottom is the one that got it
const mark = (s) => s.replace(/console\.error\(e\);\s*\}\s*$/, "console.log('#caught'); console.error(e);\n}");
const base = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'fsp-')));
let n = 0;
const out = {};
for (const [v, [k, ext]] of Object.entries(versions)) {
	out[v] = {};
	for (const [c, set] of Object.entries(cases)) {
		const d = join(base, String(++n));
		fs.mkdirSync(d);
		set(d);
		const src = typeof k === 'number' ? code[k] : k;
		fs.writeFileSync(join(d, 'main.' + ext), enc(ext) + mark(src));
		const r = spawnSync(process.execPath, ['main.' + ext], { cwd: d, encoding: 'utf8' });
		const final = join(d, 'user-data-final.json');
		const err = r.stderr.split('\n').find((l) => /^(?:\[)?\w*Error\b/.test(l.trim())) ?? '';
		out[v][c] = { exit: r.status, caught: r.stdout.includes('#caught'), stdout: r.stdout.replace('#caught\n', '').trim(), error: err.trim().replace(/ \{$/, ''), unhandled: /unhandled|triggerUncaught|Uncaught/i.test(r.stderr), wrote: fs.existsSync(final) ? fs.readFileSync(final, 'utf8') : '', stderr: r.stderr.replaceAll(d + '/', '').replaceAll(d, '.').trim() };
	}
}
fs.writeFileSync(new URL('runs.json', import.meta.url), JSON.stringify({ node: process.version, date: new Date().toISOString().slice(0, 10), runs: out }, null, '\t') + '\n');
fs.rmSync(base, { recursive: true });
