<script lang="ts">
	let { code }: { code: string } = $props();
	let n = $state(5);
	const list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
	const chunks = $derived(new Function(code + '\nreturn chunks')() as (a: number[], n: number) => number[][]);
	const rows = $derived(chunks(list, n));
</script>

<div class="play">
	<div class="row"><label><code>chunks(list, {n})</code> <input type="range" min="1" max="12" bind:value={n} aria-label="n" /></label></div>
	<div class="out">{#each rows as r, i}<div class:rest={r.length < n}><code>[{r.join(', ')}]{i < rows.length - 1 ? ',' : ''}</code></div>{/each}</div>
</div>

<style>
	.out {
		margin-top: 18px;
		font: 400 min(5.6cqi, 58px) / 1.3 var(--mono);
		letter-spacing: -0.05em;
		min-height: 5.2em;
	}
	.rest {
		color: var(--st-hot);
	}
</style>
