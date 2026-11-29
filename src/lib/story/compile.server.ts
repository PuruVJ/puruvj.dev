// the design language. a design is a stylesheet beside the post (`+design.css`). the page is always the whole post, in
// its order: a design says how pieces of it look, and what is put between them. it can not lose or reorder a word.
// plain css, plus:
//
//   pieces     title  :text("starts with")  :code(3)  :img(0)        any of these, anywhere in a selector
//   inside     ::say("a sentence")  ::line(4)  ::lines(4-6)  ::word("useMemo")
//   @group name { from: <piece>; to: <piece> }        wraps a run of pieces in <div class="name">
//   @place Name { after | before: <piece> }           a svelte component beside the post
//   @place clay(name) { after | before: <piece> }     a clay object
//   @copy name { of: <piece>::say("..."); after | before: <piece> }   a pulled line, shown again as <p class="name">
//   @label name { text: "..."; after | before: <piece> }              a word or two of ours, <b class="label name">
//   @loud;                                            in a rule: the few lines that are said loudly
//   @bare;                                            in a listing's rule: no pane, a line of code that is a headline
//   a place is a piece (next to it, inside its group) or .name (next to that whole group)
//   @post { idea: "what the reader must get" }
//
// a pointer that finds nothing, or two things, stops the build.
import { whole, text_of } from './whole.server.ts';
import { post, title } from './source.server.ts';

export type Part = { html: string } | { clay: string } | { component: string } | { open: string } | { close: true };
export type Page = { parts: Part[]; css: string; idea: string };

const plain = (t: string) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ').replace(/\s+/g, ' ');
const unquote = (s: string) => s.replace(/^\s*(["'])([\s\S]*)\1\s*$/, '$2').replace(/\\(["'])/g, '$1');
const STR = String.raw`(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')`;
const PIECE = new RegExp(String.raw`:text\((${STR})\)|:code\((\d+)\)|:img\((\d+)\)|(?<![\w.#-])title(?![\w-])`, 'g');
const INNER = new RegExp(String.raw`::say\((${STR})\)|::lines?\((\d+)(?:-(\d+))?\)|::word\((${STR})\)`, 'g');

/** html offsets of each character of an element's text */
function chars(html: string) {
	const at: number[] = [];
	let text = '';
	for (let i = 0; i < html.length; ) {
		if (html.startsWith('<!--', i)) i = html.indexOf('-->', i) + 3;
		else if (html[i] === '<') i = html.indexOf('>', i) + 1;
		else {
			const m = html[i] === '&' ? /^&#?\w+;/.exec(html.slice(i, i + 12)) : null;
			const raw = m ? m[0] : html[i];
			const c = m ? text_of(`x${raw}x`).slice(1, -1) || ' ' : raw;
			const p = plain(c) || ' ';
			if (!(p === ' ' && text.endsWith(' '))) (text += p), at.push(i);
			i += raw.length;
			if (p.length > 1) for (let k = 1; k < p.length; k++) at.push(i - raw.length);
		}
	}
	at.push(html.length);
	return { text, at };
}

export async function compile(slug: string, source: string): Promise<Page> {
	const fail = (why: string): never => {
		throw new Error(`${slug}/+design.css: ${why}`);
	};
	const src = source.replace(new RegExp(String.raw`\/\*[\s\S]*?\*\/|${STR}`, 'g'), (m) => (m.startsWith('/*') ? '' : m));
	const date = /\d{4}-\d\d-\d\d/.exec(file_of(slug))?.[0].replaceAll('-', '.') ?? '';
	const all = [
		{ html: `<header class="title"><time class="when">${date}</time><h1>${title(slug)}</h1></header>`, text: 'title', tag: 'header' },
		...(await whole(slug)),
	].map((p) => ({ ...p, html: p.html.replace(/^<div class="code-only">(<pre[\s\S]*<\/pre>)<\/div>$/, '$1'), plain: plain(p.text), id: '' }));
	const is_code = (p: (typeof all)[number]) => p.html.includes('<pre');
	const is_img = (p: (typeof all)[number]) => !is_code(p) && /<(img|picture|video)\b/.test(p.html);

	function piece(m: RegExpMatchArray): number {
		const [whole_, text, code, img] = m;
		if (text != null) {
			const q = plain(unquote(text));
			let hits = all.flatMap((p, i) => (i && p.plain.startsWith(q) ? [i] : []));
			const same = hits.filter((i) => all[i].plain === q || all[i].plain.replace(/\s*#$/, '') === q);
			if (hits.length > 1 && same.length) hits = same;
			return hits.length === 1 ? hits[0] : fail(`${hits.length} pieces start with "${q}", not one`);
		}
		if (code == null && img == null) return 0;
		const hits = all.flatMap((p, i) => ((code != null ? is_code(p) : is_img(p)) && i ? [i] : []));
		return hits[+(code ?? img)] ?? fail(`there is no ${whole_}`);
	}
	const one = (s: string) => {
		const m = [...s.matchAll(PIECE)][0];
		return m ? piece(m) : fail(`"${s.trim()}" points at no piece`);
	};

	let n = 0;
	const said = new Map<string, string>();
	/** a piece's name in css, and the things inside it that were asked for */
	const name = (i: number) => ((all[i].id ||= `p${i}`), `[data-p='${all[i].id}']`);
	function inside(i: number, kind: RegExpMatchArray): string {
		const [, say, from, to, word] = kind;
		const key = `${i} ${kind[0]}`;
		const had = said.get(key);
		if (had) return had;
		const p = all[i];
		const id = `s${n++}`;
		if (from != null) {
			const lo = +from;
			const hi = +(to ?? from);
			let k = 0;
			p.html = p.html.replace(/<span (?:data-s="([^"]*)" )?class="line([^"]*)"/g, (s, was, rest) => (++k >= lo && k <= hi ? `<span data-s="${was ? `${was} ` : ''}${id}" class="line${rest}"` : s));
			if (k < hi) fail(`${kind[0]}: that listing has ${k} lines`);
		} else if (word != null) {
			const q = unquote(word).replace(/&/g, '&amp;').replace(/</g, '&lt;');
			const was = p.html;
			p.html = p.html.replace(new RegExp(`(<span\\b(?![^>]*data-s)[^>]*)(>)(\\s*)${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s*)(</span>)`, 'g'), `$1 data-s="${id}"$2$3${q.replace(/\$/g, '$$$$')}$4$5`);
			if (p.html === was) fail(`${kind[0]} is not a word of that listing`);
		} else {
			const q = plain(unquote(say));
			const { text, at } = chars(p.html);
			const a = text.indexOf(q);
			if (a < 0) fail(`"${q}" is not said there`);
			// to the end of the sentence, unless what was asked for already ends one
			const stop = /[.!?:…]["')\]]*$/.test(q) ? { index: 0, 0: '' } : /[.!?:…]+["')\]]*(?=\s|$)|$/.exec(text.slice(a + q.length))!;
			const b = a + q.length + stop.index + stop[0].length;
			let x = at[a];
			let y = b < text.length ? at[b - 1] + (html_len(p.html, at[b - 1])) : p.html.lastIndexOf('</');
			let mid = p.html.slice(x, y);
			// take in the tags that only half stand inside
			const open = [...mid.matchAll(/<(\/?)(\w+)[^>]*>/g)].reduce((d, t) => d + (t[1] ? -1 : 1), 0);
			if (open > 0) (y = p.html.indexOf('>', p.html.indexOf('</', y)) + 1), (mid = p.html.slice(x, y));
			if (open < 0) (x = p.html.lastIndexOf('<', x - 1)), (mid = p.html.slice(x, y));
			p.html = `${p.html.slice(0, x)}<span data-s="${id}">${mid}</span>${p.html.slice(y)}`;
		}
		said.set(key, `[data-s~='${id}']`);
		return `[data-s~='${id}']`;
	}

	// the at-rules
	const before = new Map<number, Part[]>();
	const after = new Map<number, Part[]>();
	const put = (decl: Record<string, string>, part: Part, what: string) => {
		const where = decl.before ?? decl.after ?? fail(`${what}: say where, with after or before`);
		// `.name` is a whole group: beside it, not in it
		if (where.startsWith('.')) return void round.push({ name: where.slice(1), at: decl.before ? 'before' : 'after', part });
		const side = decl.before ? before : after;
		const i = one(where);
		side.set(i, [...(side.get(i) ?? []), part]);
	};
	let idea = '';
	const round: { name: string; at: string; part: Part }[] = [];
	const groups: { name: string; a: number; b: number }[] = [];
	const later: (() => void)[] = [];
	let css = src.replace(new RegExp(String.raw`@(post|group|place|copy|label)\b([^{;]*)\{((?:${STR}|[^{}"'])*)\}`, 'g'), (_m, kind: string, head: string, body: string) => {
		const decl = Object.fromEntries([...body.matchAll(new RegExp(String.raw`([a-z]+)\s*:\s*((?:${STR}|[^;"'])+);?`, 'g'))].map((d) => [d[1], d[2].trim()]));
		const nm = head.trim();
		if (kind === 'post') idea = unquote(decl.idea ?? '');
		else if (kind === 'group') {
			const a = one(decl.from ?? fail(`@group ${nm}: from where?`));
			const b = decl.to ? one(decl.to) : a;
			if (b < a) fail(`@group ${nm} ends before it starts`);
			groups.push({ name: nm, a, b });
		} else if (kind === 'place') {
			const clay = /^clay\(([\w-]+)\)$/.exec(nm)?.[1];
			put(decl, clay ? { clay } : { component: nm }, `@place ${nm}`);
		} else if (kind === 'label') put(decl, { html: `<b class="label ${nm}">${unquote(decl.text ?? '')}</b>` }, `@label ${nm}`);
		else {
			const of = decl.of ?? fail(`@copy ${nm}: of what?`);
			const i = one(of);
			const say = [...of.matchAll(INNER)][0];
			let text = all[i].html;
			if (say?.[1]) {
				const q = plain(unquote(say[1]));
				const { text: t, at } = chars(all[i].html);
				const a = t.indexOf(q);
				if (a < 0) fail(`@copy ${nm}: "${q}" is not said there`);
				const stop = /[.!?…]["')\]]*$/.test(q) ? 0 : (/[.!?:…]+["')\]]*(?=\s|$)|$/.exec(t.slice(a + q.length)) as RegExpExecArray);
				const b = a + q.length + (stop ? stop.index + stop[0].length : 0);
				text = all[i].html.slice(at[a], at[b - 1] + html_len(all[i].html, at[b - 1]));
			}
			later.push(() => put(decl, { html: `<p class="copy ${nm}">${text.replace(/^<(p|h\d|li)\b[^>]*>|<\/(p|h\d|li)>$/g, '').replace(/<a class="og-heading-anchor[\s\S]*?<\/a>/g, '')}</p>` }, `@copy ${nm}`));
		}
		return '';
	});
	for (const f of later) f();

	// the selectors, deepest first: each piece, then what is inside it
	css = css.replace(/@loud\b;?/g, LOUD).replace(/@bare\b;?/g, BARE);
	css = css.replace(new RegExp(`(${PIECE.source})((?:${INNER.source})?)`, 'g'), (hit: string) => {
		if (!/:(text|code|img)\(|title/.test(hit)) return hit;
		const p = [...hit.matchAll(PIECE)][0];
		const i = piece(p);
		const k = [...hit.matchAll(INNER)][0];
		return name(i) + (k ? ' ' + inside(i, k) : '');
	});

	groups.sort((x, y) => x.a - y.a || y.b - x.b);
	for (const g of groups) for (const h of groups) if (g !== h && g.a < h.a && h.a <= g.b && h.b > g.b) fail(`@group ${g.name} and @group ${h.name} cross`);
	const about = (g: (typeof groups)[number], at: string) => round.filter((r) => r.at === at && g.name.split(/\s+/).includes(r.name)).map((r) => r.part);
	for (const r of round) if (groups.filter((g) => g.name.split(/\s+/).includes(r.name)).length !== 1) fail(`.${r.name} is not one group`);
	const parts: Part[] = [];
	const add = (html: string) => {
		const last = parts.at(-1);
		if (last && 'html' in last) last.html += '\n' + html;
		else parts.push({ html });
	};
	all.forEach((p, i) => {
		for (const g of groups) if (g.a === i) {
			for (const x of about(g, 'before')) 'html' in x ? add(x.html) : parts.push(x);
			parts.push({ open: g.name });
		}
		for (const x of before.get(i) ?? []) 'html' in x ? add(x.html) : parts.push(x);
		add(p.id ? p.html.replace(/^<([\w-]+)/, `<$1 data-p="${p.id}"`) : p.html);
		for (const x of after.get(i) ?? []) 'html' in x ? add(x.html) : parts.push(x);
		for (const g of [...groups].reverse()) if (g.b === i) {
			parts.push({ close: true });
			for (const x of about(g, 'after')) 'html' in x ? add(x.html) : parts.push(x);
		}
	});
	return { parts, css: css.trim(), idea };
}
const LOUD = `display: block; max-width: 22em; margin-block: 0.55em; font-size: clamp(29px, 3.9cqi, 46px); font-weight: 600; font-variation-settings: 'wdth' 78; letter-spacing: -0.04em; line-height: 1; text-wrap: balance; code { padding: 0; background: none; border: 0; }`;
const BARE = `padding: 0; border: 0; background: none !important; line-height: 1.15; letter-spacing: -0.045em;`;
const html_len = (html: string, i: number) => (html[i] === '&' ? (/^&#?\w+;/.exec(html.slice(i, i + 12))?.[0].length ?? 1) : 1);
const files = Object.keys(import.meta.glob('../../content/blog/*/+doc.svx'));
const file_of = (slug: string) => files.find((f) => f.split('/').at(-2)!.slice(11) === slug) ?? (post(slug), '');
