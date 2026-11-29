<script lang="ts">
	import { slice } from './slice.js';
	let { code }: { code: string } = $props();
	let rows = $state<{ len: number; a: number; b: number }[]>([]);
	function time(len: number) {
		const chunks = new Function(code + '\nreturn chunks')() as (a: number[], n: number) => unknown;
		const list = Array.from({ length: len }, (_, i) => i);
		const t = performance.now();
		chunks(list, 5);
		const m = performance.now();
		slice(list, 5);
		const b = performance.now() - m;
		rows = [...rows.filter((r) => r.len !== len), { len, a: m - t, b }].sort((x, y) => x.len - y.len);
	}
	const top = $derived(Math.max(1, ...rows.flatMap((r) => [r.a, r.b])));
	const ms = (x: number) => (x < 1 ? x.toFixed(1) : String(Math.round(x))) + 'ms';
</script>

<div class="st-live">
	<div class="st-bar">
		<span>items, n = 5</span>
		{#each [1000, 10_000, 50_000, 100_000] as len}<button type="button" onclick={() => time(len)}>{len.toLocaleString('en')}</button>{/each}
	</div>
	<div class="rows">
		{#each rows as r (r.len)}
			<div class="len">{r.len.toLocaleString('en')}</div>
			<div class="r"><span>splice</span><i style="width:{(r.a / top) * 100}%"></i><b>{ms(r.a)}</b></div>
			<div class="r two"><span>slice</span><i style="width:{(r.b / top) * 100}%"></i><b>{ms(r.b)}</b></div>
		{/each}
	</div>
</div>

<style>
	.rows {
		margin-top: 12px;
		min-height: 66px;
	}
	.len {
		margin-top: 6px;
		color: var(--ink-3);
	}
	.r {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr) 68px;
		align-items: center;
		gap: 8px;
	}
	i {
		height: 8px;
		min-width: 1px;
		background: var(--st-hot);
	}
	.two i {
		background: var(--ink-3);
	}
	b {
		font: 12px/1.5 var(--mono);
		text-align: right;
		color: var(--ink);
	}
</style>
