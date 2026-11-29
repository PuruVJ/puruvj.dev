// @ts-nocheck
// the post's own job: headless chrome takes a picture of 12 pages, one at a time, then in the post's chunks of 5.
// real pages of this site, from a local server. writes shots.json.
// PLAYWRIGHT=/path/to/playwright/index.mjs node src/lib/stories/split-array-chunks/record.mjs http://localhost:4931
import fs from 'node:fs';
import os from 'node:os';
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const base = process.argv[2];
const post = fs.readFileSync(new URL('../../../content/blog/2020-09-27-split-array-chunks/+doc.svx', import.meta.url), 'utf8');
const code = [...post.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[2].trimEnd());
const chunks = new Function(code[3] + '\nreturn chunks')();
const urls = fs.readdirSync(new URL('../../../content/blog/', import.meta.url)).filter((f) => /^\d/.test(f)).sort().slice(-12).map((f) => `${base}/writing/${f.slice(11)}/full`);
const real = [];
for (const u of urls) real.push((await fetch(u)).ok ? u : u.replace('/full', ''));
const b = await chromium.launch();
// the slow network a real page comes over: 40ms away, 10 megabits
async function shot(c, url, i, t0, out) {
	const p = await c.newPage();
	const start = performance.now() - t0;
	const s = await c.newCDPSession(p);
	await s.send('Network.emulateNetworkConditions', { offline: false, latency: net.latency, downloadThroughput: net.down, uploadThroughput: net.down });
	await p.goto(url);
	await p.screenshot();
	out.push({ i, start: Math.round(start), end: Math.round(performance.now() - t0) });
	await p.close();
}
let net;
async function pass(n) {
	const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
	const out = [];
	const t0 = performance.now();
	for (const group of chunks(real.map((u, i) => [u, i]), n)) await Promise.all(group.map(([u, i]) => shot(c, u, i, t0, out)));
	const total = Math.round(performance.now() - t0);
	await c.close();
	return { n, total, shots: out.sort((a, b) => a.i - b.i) };
}
const result = {};
for (const [name, x] of Object.entries({ localhost: { latency: 0, down: -1 }, '10 Mbps, 40ms': { latency: 40, down: 1.25e6 } })) {
	net = x;
	await pass(1);
	const reps = { 1: [], 4: [], 5: [], 12: [] };
	for (let k = 0; k < 7; k++) for (const n of Object.keys(reps)) reps[n].push(await pass(+n));
	result[name] = Object.values(reps).map((r) => r.sort((a, b) => a.total - b.total)[3]);
	console.log(name, result[name].map((r) => `${r.n}: ${r.total}ms`).join(', '));
}
const version = b.version();
await b.close();
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify({ chrome: version, cpu: os.cpus()[0].model, date: new Date().toISOString().slice(0, 10), reps: 7, pages: real.map((u) => new URL(u).pathname), result }) + '\n');
