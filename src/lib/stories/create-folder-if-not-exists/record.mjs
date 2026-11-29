// @ts-nocheck
// runs the post's own code against real folders and writes what happened to runs.json.
// node src/lib/stories/create-folder-if-not-exists/record.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const post = fs.readFileSync(new URL('../../../content/blog/2021-01-18-create-folder-if-not-exists/+doc.svx', import.meta.url), 'utf8');
const code = [...post.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[2].trimEnd());
const base = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'mk-')));
let n = 0;
const fresh = () => (fs.mkdirSync(join(base, String(++n))), join(base, String(n)));
const clean = (s, d) => s.replaceAll(d + '/', '').replaceAll(d, '.').trim();
const kind = (p) => {
	const s = fs.lstatSync(p, { throwIfNoEntry: false });
	return !s ? 'nothing' : s.isDirectory() ? 'folder' : 'file';
};

// the first one, saved as each kind of file
const forms = [['tldr.cjs', code[0]], ['tldr.mjs', code[0]], ['tldr.js', code[0]], ['main.cjs', code[0].replace(/^try/m, 'async function main() {\ntry') + '\n}\nmain();']].map(([file, src]) => {
	const d = fresh();
	fs.writeFileSync(join(d, file), src);
	const r = spawnSync(process.execPath, [file], { cwd: d, encoding: 'utf8' });
	const err = r.stderr.split('\n').find((l) => /^\w*Error\b/.test(l)) ?? '';
	return { file, exit: r.status, error: clean(err, d), made: kind(join(d, 'folderPath')) };
});

// ensureFolder, in five rooms
const rooms = {
	missing: { path: 'out', set: () => {} },
	exists: { path: 'out', set: (d) => fs.mkdirSync(join(d, 'out')) },
	'no parent': { path: 'a/b/out', set: () => {} },
	'a file is there': { path: 'out', set: (d) => fs.writeFileSync(join(d, 'out'), '') },
	'no permission': { path: 'locked/out', set: (d) => fs.mkdirSync(join(d, 'locked'), { mode: 0o555 }) },
};
const fixed = fs.readFileSync(new URL('fixed.txt', import.meta.url), 'utf8');
const run = (src, room, path) => {
	const d = fresh();
	room.set(d);
	// the same mkdir, with its result written down on the way through
	const head = `const real = require('fs').promises.mkdir; let threw = null;\nconst mkdir = async (...a) => { try { return await real(...a) } catch (e) { threw = e; throw e } };\n`;
	const tail = `\nconst path = ${JSON.stringify(path)};\nensureFolder(path).then(() => ({ ok: true }), (e) => ({ ok: false, e })).then(async ({ ok, e }) => {\n let next; try { require('fs').writeFileSync(path + '/a.txt', 'x'); next = 'ok' } catch (x) { next = x.code }\n console.log(JSON.stringify({ mkdir: threw ? threw.message : 'ok', code: threw && threw.code, ensure: ok ? 'resolved' : 'rejected', next })) });`;
	fs.writeFileSync(join(d, 'run.cjs'), head + src + tail);
	const r = spawnSync(process.execPath, ['run.cjs'], { cwd: d, encoding: 'utf8' });
	if (r.status) throw new Error(r.stderr);
	return { ...JSON.parse(clean(r.stdout, d)), after: kind(join(d, path)) };
};
const runs = Object.entries(rooms).map(([name, room]) => ({ name, path: room.path, post: run(code[1], room, room.path), recursive: run(fixed, room, room.path) }));
fs.writeFileSync(new URL('runs.json', import.meta.url), JSON.stringify({ node: process.version, date: new Date().toISOString().slice(0, 10), os: process.platform, forms, runs }, null, '\t') + '\n');
spawnSync('chmod', ['-R', 'u+w', base]);
fs.rmSync(base, { recursive: true });
