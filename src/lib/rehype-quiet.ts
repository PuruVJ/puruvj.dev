// outside links open in a new tab. a video is the post's own: it imports its file with `?url` (and a
// still for its poster) in a <script> at the top, and sets its width and height so nothing jumps.
type Node = {
	type: string;
	tagName?: string;
	value?: string;
	properties?: Record<string, unknown>;
	children?: Node[];
};

function walk(node: Node) {
	if (!node.children) return;
	const out: Node[] = [];
	for (const c of node.children) {
		if (c.type === 'element' && c.tagName === 'a') {
			const href = String(c.properties?.href ?? '');
			if (/^https?:\/\//.test(href) && !href.startsWith('https://puruvj.dev')) {
				c.properties!.target = '_blank';
				c.properties!.rel = ['noopener', 'noreferrer'];
			}
		}
		walk(c);
		out.push(c);
	}
	// an empty paragraph (one the markdown left around raw html) is dropped
	node.children = out.filter(
		(c) =>
			!(
				c.type === 'element' &&
				c.tagName === 'p' &&
				(c.children ?? []).every((k) => k.type === 'text' && !String(k.value).trim())
			),
	);
}

export function rehypeQuiet() {
	return (tree: Node) => walk(tree);
}
