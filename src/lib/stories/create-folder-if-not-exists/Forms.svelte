<script lang="ts">
	import data from './runs.json';
	let k = $state(0);
	const f = $derived(data.forms[k]);
</script>

<div class="st-live">
	<div class="st-bar">
		{#each data.forms as x, i}<button type="button" aria-pressed={k === i} onclick={() => (k = i)}>{x.file === 'main.cjs' ? 'in an async function' : x.file}</button>{/each}
	</div>
	<div class="st-nums">
		<span><b class:st-hot={f.exit !== 0}>{f.exit}</b>exit code</span>
		<span><b>{f.made}</b>at folderPath</span>
	</div>
	<div class="st-out" class:st-hot={f.error}>$ node {f.file}{f.error ? '\n' + f.error : ''}</div>
	<div class="by">recorded {data.date}, node {data.node}</div>
</div>

<style>
	.st-out {
		min-height: 7.5em;
	}
	.by {
		font-size: 10.5px;
		color: var(--ink-3);
	}
</style>
