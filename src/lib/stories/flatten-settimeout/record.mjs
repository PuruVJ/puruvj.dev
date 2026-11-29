// @ts-nocheck
// runs the post's two snippets with a mark put before every statement, and writes down the order the lines ran in: flow.json.
// node src/lib/stories/flatten-settimeout/record.mjs
import fs from 'node:fs';
import ts from 'typescript';
const post = fs.readFileSync(new URL('../../../content/blog/2020-09-28-flatten-settimeout/+doc.svx', import.meta.url), 'utf8');
const code = [...post.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[2].trimEnd());
const Async = (async () => {}).constructor;
async function trace(src) {
	const sf = ts.createSourceFile('x.js', src, ts.ScriptTarget.Latest, true);
	const line = (p) => sf.getLineAndCharacterOfPosition(p).line;
	const put = [];
	let deep = 0;
	const walk = (n, d) => {
		if (ts.isFunctionLike(n)) deep = Math.max(deep, ++d);
		if (ts.isExpressionStatement(n)) put.push([n.getStart(), `L(${line(n.getStart())});`]);
		if (ts.isNumericLiteral(n)) put.push([n.getStart(), `(L(${line(n.getStart())}),`], [n.end, ')']);
		ts.forEachChild(n, (c) => walk(c, d));
	};
	walk(sf, 0);
	let s = src;
	for (const [at, text] of put.sort((a, b) => b[0] - a[0])) s = s.slice(0, at) + text + s.slice(at);
	const stops = [];
	let last = performance.now();
	const L = (n) => {
		const t = performance.now();
		if (stops.at(-1)?.line !== n) stops.push({ line: n, waited: t - last > 100 });
		last = t;
	};
	await new Async('L', 'doTask1', 'doTask2', 'doTask3', code[2] + '\n' + s)(L, () => {}, () => {}, () => {});
	await new Promise((r) => setTimeout(r, 600));
	return { lines: src.split('\n').length, deep, back: stops.filter((x, i) => i && x.line < stops[i - 1].line).length, stops };
}
fs.writeFileSync(new URL('flow.json', import.meta.url), JSON.stringify({ node: process.version, date: new Date().toISOString().slice(0, 10), 1: await trace(code[1]), 4: await trace(code[4]) }, null, '\t') + '\n');
