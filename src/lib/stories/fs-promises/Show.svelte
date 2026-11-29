<script lang="ts">
	let { runs, by }: { runs: { name: string; exit: number | null; caught: boolean; wrote: string; out: string }[]; by: string } = $props();
	let k = $state(0);
	const r = $derived(runs[k]);
	const failed = $derived(k > 0);
</script>

<div class="st-live">
	<div class="st-bar">
		{#each runs as x, i}<button type="button" aria-pressed={k === i} onclick={() => (k = i)}>{x.name}</button>{/each}
	</div>
	<div class="st-nums">
		<span><b class:st-hot={failed && !r.caught}>{r.caught ? 'ran' : failed ? 'missed it' : 'idle'}</b>the catch at the bottom</span>
		<span><b>{r.exit}</b>exit code</span>
		<span><b>{r.wrote ? r.wrote.length : 0}</b>bytes written</span>
	</div>
	<div class="st-out" class:st-hot={failed && !r.caught}>{r.out}</div>
	<div class="by">{by}</div>
</div>

<style>
	.st-out {
		min-height: 9em;
	}
	.by {
		margin-top: 8px;
		font-size: 10.5px;
		color: var(--ink-3);
	}
</style>
