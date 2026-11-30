<script lang="ts">
	// a code block of the post's, by number, or some lines of it ("3" or "3-5"), pulled back to the left edge.
	// `hot` marks lines, `dim` fades them, `mark` picks out names (with commas).
	// three lines or more stand on a pane, as in the plain posts (`bare`: not). `fold` only breaks a long line for the page. `mine` is code the post does not have.
	import { getContext } from 'svelte';
	import { blocks } from './source.server.ts';
	import { lines as paint } from './shiki.server.ts';

	let { n, lines, hot = [], dim = [], mark = '', fold, mine, bare = false, lang = 'js' }: { n?: number; lines?: string; hot?: number[]; dim?: number[]; mark?: string; fold?: string; mine?: string; bare?: boolean; lang?: string } = $props();
	const slug = getContext<string>('post');

	async function build(n?: number, lines?: string, fold?: string, mine?: string, lang = 'js') {
		const b = mine != null ? { code: mine, lang } : blocks(slug)[n!];
		if (!b) throw new Error(`${slug} has no code block ${n}`);
		const all = b.code.split('\n');
		const [from, to = from] = lines ? lines.split('-').map(Number) : [1, all.length];
		if (to > all.length) throw new Error(`${slug}: block ${n} has ${all.length} lines, not ${to}`);
		let rows = all.slice(from - 1, to).map((text, i) => ({ text, no: from + i }));
		const pad = Math.min(...rows.filter((r) => r.text.trim()).map((r) => /^\s*/.exec(r.text)![0].length));
		rows = rows.map((r) => ({ ...r, text: r.text.slice(pad) }));
		if (fold)
			rows = rows.flatMap((r) => {
				const at = r.text.indexOf(fold);
				if (at < 0) return [r];
				const ind = /^\s*/.exec(r.text)![0];
				return [{ ...r, text: r.text.slice(0, at + fold.length).trimEnd() }, { ...r, text: ind + '  ' + r.text.slice(at + fold.length) }];
			});
		const html = await paint(rows.map((r) => r.text).join('\n'), b.lang);
		return { wide: Math.max(...rows.map((r) => r.text.length)), rows: rows.map((r, i) => ({ html: html[i], no: r.no, ind: /^\s*/.exec(r.text)![0].replace(/\t/g, '  ').length })) };
	}
	const marked = (html: string) => mark.split(',').filter(Boolean).reduce((h, w) => h.replaceAll(`>${w}<`, ` class="mark">${w}<`), html);
	const v = $derived(await build(n, lines, fold, mine, lang));
</script>

<!-- a pane can scroll sideways, so the keyboard can reach it -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<pre class="cut-code" class:pane={!bare && v.rows.length > 2} tabindex={!bare && v.rows.length > 2 ? 0 : undefined} style:--n={v.wide}><code>{#each v.rows as r, i}<span class="l" style:--in={r.ind} class:hot={hot.includes(r.no)} class:dim={dim.includes(r.no)}>{@html marked(r.html) || ' '}</span>{i < v.rows.length - 1 ? '\n' : ''}{/each}</code></pre>
