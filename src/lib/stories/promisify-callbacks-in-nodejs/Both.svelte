<script lang="ts">
	import data from './runs.json';
	let k = $state(0);
	const r = $derived(data.runs[k]);
	// what the callback was given, and did not come back out of the promise
	const lost = $derived(r.how === 'pending' || r.name === 'a method' || r.name.startsWith('your own'));
</script>

<div class="st-live">
	<div class="st-bar">
		{#each data.runs as x, i}<button type="button" aria-pressed={k === i} onclick={() => (k = i)}>{x.name}</button>{/each}
	</div>
	<div class="st-two two">
		<div>
			<div class="call">{r.call}</div>
			<dl>{#each r.args as a, i}<div><dt>argument {i + 1}</dt><dd>{a}</dd></div>{/each}</dl>
		</div>
		<div>
			<div class="call">{r.pcall}</div>
			<dl><div><dt>{r.how}</dt><dd class:st-hot={lost}>{r.got}</dd></div>{#if r.warn}<div><dt>warning</dt><dd class="st-hot">{r.warn}</dd></div>{/if}</dl>
		</div>
	</div>
	<div class="by">recorded {data.date}, node {data.node}</div>
</div>

<style>
	.two {
		margin-top: 14px;
		min-height: 190px;
	}
	.call {
		padding-bottom: 8px;
		border-bottom: 1px solid var(--hair);
		font: 12px/1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		color: var(--ink);
	}
	dl div {
		display: grid;
		grid-template-columns: 84px minmax(0, 1fr);
		gap: 10px;
		padding: 6px 0;
	}
	dt {
		color: var(--ink-3);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
		color: var(--ink);
	}
	dd.st-hot {
		color: var(--st-hot);
	}
	.by {
		margin-top: 8px;
		font-size: 10.5px;
		color: var(--ink-3);
	}
</style>
