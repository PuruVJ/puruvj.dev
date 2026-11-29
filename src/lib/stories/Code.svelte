<script lang="ts">
	// a post's own code block, by number (0 is its first), and, with `from`, as a diff against an earlier
	// one. `code` is for code that is not in the post, and is marked as such.
	import { fences } from './fences.server.ts';
	import { lines } from './shiki.server.ts';
	import { diff, type Line } from './diff.ts';

	let { post, n, from, code, lang, name, context = 2, flush = false }: {
		post: string;
		n?: number;
		from?: number;
		code?: string;
		lang?: string;
		name?: string;
		context?: number;
		/** a live panel sits right under it */
		flush?: boolean;
	} = $props();

	async function build(post: string, n?: number, from?: number, code?: string, lang?: string, context = 2) {
		const all = fences(post);
		const me = code != null ? { lang: lang ?? 'js', code: code.trimEnd() } : all[n!];
		if (!me) throw new Error(`${post} has no code block ${n}`);
		const old = from != null ? all[from].code : null;
		const rows: Line[] = old != null ? diff(old, me.code) : me.code.split('\n').map((text) => ({ c: ' ' as const, text }));
		const keep = rows.map((_, i) => old == null || rows.slice(Math.max(0, i - context), i + context + 1).some((r) => r.c !== ' '));
		const now = await lines(me.code, me.lang);
		const then = old != null ? await lines(old, all[from!].lang) : [];
		let i = 0;
		let j = 0;
		return rows.map((r, k) => {
			const html = r.c === '-' ? then[j] : now[i];
			const no = i + 1;
			if (r.c !== '-') i++;
			if (r.c !== '+') j++;
			return { c: r.c, html, mark: r.c === ' ' ? (old == null ? String(no) : '') : r.c === '-' ? '−' : '+', show: keep[k], gap: !keep[k] && (k === 0 || keep[k - 1]) };
		});
	}
	const view = $derived(await build(post, n, from, code, lang, context));
</script>

<figure class="st-code" class:flush class:mine={code != null}>
	{#if name || code != null}<figcaption class="mono">{name ?? ''}{#if code != null}<em>not in the post</em>{/if}</figcaption>{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" aria-label="code" tabindex="0"><code>{#each view as v}{#if v.show}<span class="l" class:add={v.c === '+'} class:del={v.c === '-'}><i aria-hidden="true">{v.mark}</i>{@html v.html || ' '}
</span>{:else if v.gap}<span class="l gap"><i aria-hidden="true">⋯</i> 
</span>{/if}{/each}</code></div>
</figure>
