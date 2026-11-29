<script lang="ts">
	import data from './runs.json';
	let { kind }: { kind: 'post' | 'recursive' } = $props();
	let k = $state(0);
	const r = $derived(data.runs[k]);
	const x = $derived(r[kind]);
	const no = $derived(x.next !== 'ok');
</script>

<div class="st-live">
	<div class="st-bar">
		{#each data.runs as x, i}<button type="button" aria-pressed={k === i} onclick={() => (k = i)}>{x.name}</button>{/each}
	</div>
	<dl>
		<div><dt>ensureFolder('{r.path}')</dt><dd class:st-hot={no && x.ensure === 'resolved'}>{x.ensure}</dd></div>
		<div><dt>mkdir inside it</dt><dd>{x.mkdir}</dd></div>
		<div><dt>{r.path} is now</dt><dd>{x.after}</dd></div>
		<div><dt>writeFile in it</dt><dd class:st-hot={no}>{x.next}</dd></div>
	</dl>
	<div class="by">recorded {data.date}, node {data.node}, {data.os}</div>
</div>

<style>
	dl {
		margin: 12px 0 8px;
	}
	dl div {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: 12px;
		padding: 7px 0;
		border-bottom: 1px solid var(--hair);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
		color: var(--ink);
	}
	dt {
		overflow-wrap: anywhere;
	}
	dd.st-hot {
		color: var(--st-hot);
	}
	.by {
		font-size: 10.5px;
		color: var(--ink-3);
	}
</style>
