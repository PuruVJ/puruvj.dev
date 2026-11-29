// the post as it is: its markdown rendered once at build, and cut where its top level elements begin. a design
// puts stretches of it between its own pieces (<Rest>), so nothing of a post is ever left out
import type { Component } from 'svelte';
import { slug_of } from './source.server.ts';

const docs = import.meta.glob('../../content/blog/*/+doc.svx') as Record<string, () => Promise<{ default: Component }>>;
const load = new Map(Object.entries(docs).map(([k, v]) => [slug_of(k), v]));
const done = new Map<string, Promise<Piece[]>>();
export type Piece = { html: string; text: string; tag: string };

const VOID = new Set(['br', 'img', 'hr', 'input', 'source', 'wbr', 'col', 'meta', 'link']);
/** the top level elements of some html */
export function pieces(html: string): Piece[] {
	const out: Piece[] = [];
	const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
	let depth = 0;
	let start = 0;
	let tag = '';
	// words (and inline elements) that stand in no paragraph are one of their own
	let loose = '';
	let last = 0;
	const flush = () => {
		if (text_of(loose)) out.push({ html: `<p>${loose.trim()}</p>`, tag: 'p', text: text_of(loose) });
		loose = '';
	};
	for (let m; (m = re.exec(html)); ) {
		if (!m[2]) continue;
		if (!depth) loose += html.slice(last, m.index).replace(/<!--[\s\S]*?-->/g, '');
		last = re.lastIndex;
		const name = m[2].toLowerCase();
		const alone = VOID.has(name) || m[3].endsWith('/');
		if (!m[1]) {
			if (!depth) (start = m.index), (tag = name);
			if (!alone) depth++;
		} else depth--;
		if (depth === 0) {
			const piece = html.slice(start, re.lastIndex);
			if (INLINE.has(tag)) {
				loose += piece;
				continue;
			}
			flush();
			out.push({ html: piece, tag, text: text_of(piece) });
		}
	}
	loose += html.slice(last);
	flush();
	return out;
}
const INLINE = new Set(['mark', 'a', 'em', 'strong', 'code', 'b', 'i', 's', 'span', 'sup', 'sub', 'kbd', 'del', 'strike']);
const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
export const text_of = (html: string) =>
	html
		.replace(/<!--[\s\S]*?-->|<[^>]+>/g, '')
		.replace(/&(#?\w+);/g, (s, n) => ENT[n] ?? (n[0] === '#' ? String.fromCodePoint(n[1] === 'x' ? parseInt(n.slice(2), 16) : +n.slice(1)) : s))
		.replace(/\s+/g, ' ')
		.trim();

export function whole(slug: string) {
	if (!done.has(slug))
		done.set(
			slug,
			(async () => {
				const { render } = await import('svelte/server');
				const doc = await load.get(slug)!();
				const { body } = await render(doc.default);
				return pieces(body);
			})(),
		);
	return done.get(slug)!;
}
