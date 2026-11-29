// every sentence in a story must be in its post, word for word. code comes from the post by number
// (src/lib/stories/Code.svelte), so it is only checked to exist. run: node scripts/check-stories.ts [slug ...]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');
const norm = (s: string) =>
	s
		.replace(/<[^>]+>/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
		.replace(/\{'([^']*)'\}/g, '$1')
		.replace(/[`*_~\\]/g, '')
		.replace(/^\s*(?:[-+>]|\d+\.)\s+/gm, '')
		.replace(/^#+\s*/gm, '')
		.replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
		.replace(/\s+/g, ' ')
		.trim();
const posts = readdirSync(new URL('src/content/blog/', root));
const only = process.argv.slice(2);
let bad = 0;
const dir = new URL('src/content/stories/', root);
for (const slug of existsSync(dir) ? readdirSync(dir).filter((s) => !s.startsWith('.') && (!only.length || only.includes(s))) : []) {
	const post = posts.find((p) => p.slice(11) === slug);
	if (!post) {
		console.log(`${slug}: no such post`);
		bad++;
		continue;
	}
	const src = read(`src/content/blog/${post}/+doc.svx`);
	const doc = read(`src/content/stories/${slug}/+doc.svx`);
	const fm = doc.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
	const fixes = new Map([...(fm.match(/^fixes:\n((?:[ \t]+.*\n?)*)/m)?.[1] ?? '').matchAll(/^\s+(['"])(.+?)\1:\s*(['"])(.+?)\3\s*$/gm)].map((m) => [norm(m[2].replace(/''/g, "'")), norm(m[4].replace(/''/g, "'"))]));
	for (const p of (fm.match(/^props:\s*\[(.*)\]/m)?.[1] ?? '').split(',').map((x) => x.trim()).filter(Boolean))
		if (!existsSync(new URL(`static/clay/props/${p}.webp`, root))) console.log(`${slug}: no prop ${p}`), bad++;
	const S = norm(src);
	const fences = (src.match(/^```/gm)?.length ?? 0) / 2;
	for (const m of doc.matchAll(/<Code[^>]*?\b(?:n|from)=\{(\d+)\}/g)) if (+m[1] >= fences) console.log(`${slug}: the post has no code block ${m[1]}`), bad++;
	const body = doc.replace(/^---[\s\S]*?\n---/, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[A-Z](?:"[^"]*"|\{(?:[^{}]|\{[^{}]*\})*\}|[^>"{])*\/>/g, '\n\n').replace(/<\/?(?:Beat|Scene|Say|Show)>/g, '\n\n');
	if (/^```/m.test(body)) console.log(`${slug}: code is written out; take it from the post with <Code n={..}>`), bad++;
	for (const block of body.split(/\n\s*\n|\n(?=\s*(?:[-+]|\d+\.)\s)/)) {
		const t = norm(block);
		if (!t) continue;
		if (!S.includes(fixes.get(t) ?? t)) console.log(`${slug}: not in the post: ${t}`), bad++;
	}
}
if (bad) process.exit(1);
