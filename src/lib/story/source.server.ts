// the one place a design's words and code come from: the post's own markdown. a design only points at
// them, and a pointer that finds nothing, or two things, stops the build.
import { marked_inline } from './inline.ts';

const raw = import.meta.glob('../../content/blog/*/+doc.svx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
export const slug_of = (path: string) => path.split('/').at(-2)!.slice(11);
const posts = new Map(Object.entries(raw).map(([k, v]) => [slug_of(k), v]));

export function post(slug: string) {
	const md = posts.get(slug);
	if (md == null) throw new Error(`no post ${slug}`);
	return md;
}

/** the post's code blocks, in order */
export function blocks(slug: string) {
	return [...post(slug).matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => ({ lang: m[1] || 'text', code: m[2].trimEnd() }));
}

/** the post's prose, a paragraph a line: no frontmatter, no code blocks, no script */
function prose(slug: string) {
	return post(slug)
		.replace(/^---\n[\s\S]*?\n---\n/, '')
		.replace(/<script[\s\S]*?<\/script>/g, '')
		.replace(/^```[\s\S]*?^```/gm, '\n\n')
		.split(/\n\s*\n/)
		.map((p) => p.replace(/^\s*(?:>\s?|#+\s|[-*]\s|\d+\.\s)/, '').replace(/\n(?:>\s?)?/g, ' ').replace(/\s+/g, ' ').trim())
		.filter(Boolean);
}

/** the sentence that has `q` in it, from `q` on: to its end, or through `to` */
export function sentence(slug: string, q: string, to?: string) {
	const hits = prose(slug).flatMap((p) => {
		const at = p.indexOf(q);
		return at < 0 ? [] : [p.slice(at)];
	});
	if (hits.length !== 1) throw new Error(`${slug}: "${q}" is in the post ${hits.length} times, not once`);
	const rest = hits[0];
	let end: number;
	if (to != null) {
		const i = rest.indexOf(to);
		if (i < 0) throw new Error(`${slug}: "${to}" does not come after "${q}"`);
		end = i + to.length;
	} else {
		const m = /[.!?:…]+["')\]*_]*(?=\s|$)/.exec(rest);
		end = m ? m.index + m[0].length : rest.length;
	}
	return marked_inline(rest.slice(0, end));
}

export function title(slug: string) {
	const t = /^title:\s*(.+)$/m.exec(post(slug))![1].trim();
	return marked_inline(t.replace(/^(['"])(.*)\1$/, (_, q, s) => (q === "'" ? s.replaceAll("''", "'") : s)).replaceAll('`', ''));
}
