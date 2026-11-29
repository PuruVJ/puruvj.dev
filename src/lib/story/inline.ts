/** the markdown a sentence can have in it, as html: `code`, **strong**, _em_, [links](/) and <mark> */
export function marked_inline(md: string) {
	const esc = (s: string) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	return md
		.split(/(`[^`]+`)/)
		.map((part, i) =>
			i % 2
				? `<code>${esc(part.slice(1, -1))}</code>`
				: esc(part)
						.replace(/&lt;(\/?mark)&gt;/g, '<$1>')
						.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
						.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
						.replace(/(^|\W)_([^_]+)_(?=\W|$)/g, '$1<em>$2</em>'),
		)
		.join('');
}
