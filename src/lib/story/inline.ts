/** the markdown a sentence can have in it, as html: `code`, **strong**, _em_, [links](/), <mark>, <kbd>, <sup> */
export function marked_inline(md: string) {
	const esc = (s: string) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	// code is put aside first, so bold, links and the rest can go round it
	const code: string[] = [];
	return esc(md.replace(/`([^`]+)`/g, (_, c) => `\u0001${code.push(esc(c)) - 1}\u0001`))
		.replace(/&lt;(\/?(?:mark|kbd|sup|strike|b|i))&gt;/g, '<$1>')
		.replace(/&lt;a href="([^"]+)"[^&]*&gt;/g, '<a href="$1">')
		.replace(/&lt;\/a&gt;/g, '</a>')
		.replace(/\[([^\]]+)\]\(&lt;([^)\s]+(?:\)[^)\s]*)?)&gt;\)/g, '<a href="$2">$1</a>')
		.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
		.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
		.replace(/~~(.+?)~~/g, '<s>$1</s>')
		.replace(/(^|[^\w/])_([^_]+)_(?=\W|$)/g, '$1<em>$2</em>')
		.replace(/(^|[^\w*])\*([^*\s][^*]*)\*(?=\W|$)/g, '$1<em>$2</em>')
		.replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${code[+i]}</code>`);
}
