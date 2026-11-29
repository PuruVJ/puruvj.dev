// a post's own code blocks, so a story never retypes them
const raw = import.meta.glob('../../content/blog/*/+doc.svx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

export type Fence = { lang: string; code: string };
export function fences(slug: string): Fence[] {
	const src = Object.entries(raw).find(([k]) => k.split('/').at(-2)!.slice(11) === slug)?.[1];
	if (!src) throw new Error(`no post ${slug}`);
	return [...src.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => ({ lang: m[1] || 'text', code: m[2].trimEnd() }));
}
