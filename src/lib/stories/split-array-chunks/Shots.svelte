<script lang="ts">
	import data from './shots.json';
	const nets = Object.keys(data.result) as (keyof typeof data.result)[];
	let net = $state(nets[0]);
	let n = $state(1);
	const runs = $derived(data.result[net]);
	const one = $derived(runs[0].total);
	const r = $derived(runs.find((x) => x.n === n)!);
</script>

<div class="st-live">
	<div class="st-bar">
		<span>pages at once</span>
		{#each runs as x}<button type="button" aria-pressed={n === x.n} onclick={() => (n = x.n)}>{x.n}</button>{/each}
	</div>
	<div class="st-bar net">
		<span>network</span>
		{#each nets as x}<button type="button" aria-pressed={net === x} onclick={() => (net = x)}>{x}</button>{/each}
	</div>
	<div class="g" role="img" aria-label="12 screenshots, {n} at once: {r.total}ms">
		{#each r.shots as s}<div><i style="left:{(s.start / one) * 100}%;width:{((s.end - s.start) / one) * 100}%"></i></div>{/each}
	</div>
	<div class="st-nums">
		<span><b>{(r.total / 1000).toFixed(2)}</b>s, 12 screenshots</span>
		<span><b>{((r.total / one) * 100).toFixed(0)}%</b>of one at a time</span>
	</div>
	<div class="by">recorded {data.date}, headless chrome {data.chrome.split('.')[0]}, {data.cpu}, 12 pages of this site, median of {data.reps}</div>
</div>

<style>
	.st-live {
		margin-top: 1.3em;
	}
	.net {
		margin-top: 8px;
	}
	.st-bar span {
		min-width: 96px;
	}
	.g {
		margin-top: 14px;
		border-left: 1px solid var(--ink-3);
	}
	.g div {
		position: relative;
		height: 11px;
		border-bottom: 1px solid var(--hair);
	}
	.g i {
		position: absolute;
		top: 2px;
		bottom: 2px;
		min-width: 2px;
		background: var(--st-hot);
	}
	.by {
		margin-top: 10px;
		font-size: 10.5px;
		color: var(--ink-3);
	}
</style>
