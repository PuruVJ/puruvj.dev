// @ts-nocheck
// calls real node functions with a callback, then through promisify, and writes down what each gave: runs.json.
// the nested one really resizes pictures, with a `gm` made of sharp. node src/lib/stories/promisify-callbacks-in-nodejs/record.mjs
import { promisify, inspect } from 'node:util';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import dns from 'node:dns';
import cp from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ts from 'typescript';
const post = fs.readFileSync(new URL('../../../content/blog/2021-01-25-promisify-callbacks-in-nodejs/+doc.svx', import.meta.url), 'utf8');
const code = [...post.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[2].trimEnd());
const d = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'pr-')));
const at = process.cwd();
process.chdir(d);
fs.writeFileSync('a.txt', 'hello');
fs.writeFileSync('b.txt', 'bye');
const show = (v) => (v instanceof Error ? (v.code ? `${v.name} ${v.code}` : `${v.name}: ${v.message}`) : inspect(v, { breakLength: 60, compact: 3 }));

const readdirPromise = new Function('fs', code[4] + '\nreturn readdirPromise')(fs);
const fd = fs.openSync('a.txt');
const split = (s, cb) => setImmediate(cb, null, ...s.split(' '));
const box = { name: 'a.txt', read(cb) { fs.readFile(this.name, 'utf8', cb); } };
let warn = [];
process.on('warning', (w) => warn.push(`${w.code ?? ''} ${w.message}`.trim()));
const cases = [
	['fs.readdir', "fs.readdir('.', callback)", "await promisify(fs.readdir)('.')", (cb) => fs.readdir('.', cb), () => promisify(fs.readdir)('.')],
	['an error', "fs.readdir('nope', callback)", "await promisify(fs.readdir)('nope')", (cb) => fs.readdir('nope', cb), () => promisify(fs.readdir)('nope')],
	['fs.read', 'fs.read(fd, Buffer.alloc(5), 0, 5, 0, callback)', 'await promisify(fs.read)(fd, Buffer.alloc(5), 0, 5, 0)', (cb) => fs.read(fd, Buffer.alloc(5), 0, 5, 0, cb), () => promisify(fs.read)(fd, Buffer.alloc(5), 0, 5, 0)],
	['exec', "exec('echo hi', callback)", "await promisify(exec)('echo hi')", (cb) => cp.exec('echo hi', cb), () => promisify(cp.exec)('echo hi')],
	['dns.lookup', "dns.lookup('localhost', callback)", "await promisify(dns.lookup)('localhost')", (cb) => dns.lookup('localhost', cb), () => promisify(dns.lookup)('localhost')],
	['your own, two values', "split = (s, cb) => setImmediate(cb, null, ...s.split(' '))\nsplit('puru vijayvargia', callback)", "await promisify(split)('puru vijayvargia')", (cb) => split('puru vijayvargia', cb), () => promisify(split)('puru vijayvargia')],
	['a method', "box = { name: 'a.txt', read(cb) { fs.readFile(this.name, 'utf8', cb) } }\nbox.read(callback)", 'await promisify(box.read)()', (cb) => box.read(cb), () => promisify(box.read)()],
	['setTimeout', "setTimeout(callback, 20, 'done')", "await promisify(setTimeout)(20, 'done')", (cb) => setTimeout(cb, 20, 'done'), () => promisify(setTimeout)(20, 'done')],
	['already a promise', "fs.promises.readdir('.', callback)", "await promisify(fs.promises.readdir)('.')", (cb) => void fs.promises.readdir('.', cb).catch(() => {}), () => promisify(fs.promises.readdir)('.')],
];
const runs = [];
for (const [name, call, pcall, f, g] of cases) {
	const late = (ms) => new Promise((r) => setTimeout(r, ms, ['never called, 1s']));
	warn = [];
	let args;
	try { args = await Promise.race([new Promise((r) => f((...a) => r(a.map((x) => show(x))))), late(1000)]); } catch (e) { args = ['throws ' + show(e)]; }
	let got, how;
	try { const r = await Promise.race([g().then((v) => [show(v), 'resolves']), late(1000).then(() => ['never settles, 1s', 'pending'])]); [got, how] = r; } catch (e) { [got, how] = [show(e), 'rejects']; }
	await new Promise((r) => setTimeout(r, 5));
	runs.push({ name, call, pcall, args, got, how, warn: warn.join('\n') });
}
// the post's own readdirPromise, beside promisify and fs.promises
const same = [await readdirPromise('.'), await promisify(fs.readdir)('.'), await fs.promises.readdir('.')].map((x) => show(x));
const bad = [];
for (const f of [readdirPromise, promisify(fs.readdir), fs.promises.readdir]) bad.push(await f('nope').catch((e) => show(e)));

// how deep each block's functions go
const depth = (src) => { let m = 0; const walk = (n, k) => { const fn = ts.isFunctionLike(n); if (fn) k++; m = Math.max(m, k); ts.forEachChild(n, (c) => walk(c, k)); }; walk(ts.createSourceFile('x.js', src, ts.ScriptTarget.Latest, true), 0); return m; };
const indent = (src) => Math.max(...src.split('\n').map((l) => l.match(/^ */)[0].length)) / 2;
const shape = code.map((c, n) => ({ n, lines: c.split('\n').length, functions: depth(c), indent: indent(c) }));

// the nested block, run
const req = createRequire(new URL('../../../../package.json', import.meta.url));
fs.mkdirSync('in'); fs.mkdirSync('out');
await req('sharp')({ create: { width: 400, height: 200, channels: 3, background: '#888' } }).jpeg().toFile('in/a.jpg');
const head = `const fs = require('fs'); const sharp = require(${JSON.stringify(req.resolve('sharp'))}); const source = 'in/', dest = 'out/', widths = [100, 200];
const gm = (file) => ({ w: 0, h: 0, size(cb) { sharp(file).metadata().then((m) => cb.call(this, null, { width: m.width, height: m.height }), (e) => cb.call(this, e)); return this }, resize(w, h) { this.w = w; this.h = h; return this }, write(to, cb) { sharp(file).resize(this.w, this.h).toFile(to).then(() => cb.call(this, null), (e) => cb.call(this, e)) } });\n`;
fs.writeFileSync('hell.cjs', head + code[1]);
fs.writeFileSync('strict.cjs', "'use strict';\n" + head + code[1]);
fs.writeFileSync('zero.cjs', code[0]);
const go = (f) => { const r = spawnSync(process.execPath, [f], { encoding: 'utf8' }); return { exit: r.status, out: r.stdout.trim(), error: r.stderr.split('\n').find((l) => /^\w*Error\b/.test(l)) ?? '' }; };
const hell = { sloppy: go('hell.cjs'), made: [], strict: null };
for (const f of fs.readdirSync('out')) { const m = await req('sharp')('out/' + f).metadata(); hell.made.push(`${f} ${m.width}x${m.height}`); }
hell.strict = go('strict.cjs');
const zero = go('zero.cjs');
// the .then chain and the await version, with a fetch that answers
const stub = async () => ({ json: async () => ({ n: 1 }) });
const chain = new Function('fetch', 'cleanUpData', 'doEpicShit', code[2] + '\nreturn finalData');
const p = chain(stub, (x) => x, (x) => 'shit, done');
const chained = { finalData: show(p), awaited: show(await p) };
process.chdir(at);
fs.writeFileSync(new URL('runs.json', import.meta.url), JSON.stringify({ node: process.version, date: new Date().toISOString().slice(0, 10), runs, same, bad, shape, hell, zero, chained }, null, '\t').replaceAll(d, '.') + '\n');
fs.rmSync(d, { recursive: true });
