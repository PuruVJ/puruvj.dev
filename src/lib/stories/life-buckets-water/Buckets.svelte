<script lang="ts">
	import { run, N, STEPS } from './model.ts';
	const START = { leak: 0.8, supply: 2.6, bonus: 7.8, dry: 27 };
	let k = $state(12);
	let leak = $state<number | null>(START.leak);
	let supply = $state<number | null>(START.supply);
	let bonus = $state<number | null>(START.bonus);
	let dry = $state<number | null>(START.dry);
	const pos = (x: number | null, hi: number) => Math.min(hi, Math.max(0, Number(x) || 0));
	const r = $derived(run({ k, leak: pos(leak, 20) / 100, supply: pos(supply, 100) / 100, bonus: pos(bonus, 100) / 100, dry: pos(dry, STEPS) }));
	const W = 600;
	const x = (t: number) => (t / (STEPS - 1)) * W;
	const line = (h: (number | null)[]) =>
		h.map((v, t) => (v == null ? '' : `${t && h[t - 1] != null ? 'L' : 'M'}${x(t).toFixed(1)} ${(250 - v * 248).toFixed(1)}`)).join('');
	const ends = $derived([...new Set(r.H.map((h) => h.indexOf(null)).filter((t) => t > 0))]);
	const peak = $derived(Math.max(...r.sup, 0.16));
	const tap = $derived('M0 60' + r.sup.map((v, t) => `L${x(t).toFixed(1)} ${(60 - (v / peak) * 56).toFixed(1)}`).join('') + `L${W} 60`);
	const reset = () => ({ leak, supply, bonus, dry } = START);
</script>

<div class="st-live">
	<div class="st-bar" role="group" aria-label="buckets the tap is split between">
		<span class="lab">{N} buckets, one tap, split between</span>
		{#each [12, 6, 4, 3, 2, 1] as n}<button type="button" aria-pressed={k === n} onclick={() => (k = n)}>{n}</button>{/each}
	</div>
	<div class="ax"><span>overflowing</span><span>a model, not data</span></div>
	<div class="ch">
		<svg viewBox="0 0 {W} 250" preserveAspectRatio="none" role="img" aria-label="level of each bucket over time: {r.full} overflowing, {r.wet} wet, {r.lost} gone">
			{#each r.H as h, i}<path class:f={r.won[i]} d={line(h)} />{/each}
		</svg>
		{#each ends as t}<i aria-hidden="true" style="left:{(x(t) / W) * 100}%">×</i>{/each}
	</div>
	<div class="ax"><span>dry</span><span>step {STEPS}</span></div>
	<svg class="tap" viewBox="0 0 {W} 60" preserveAspectRatio="none" role="img" aria-label="water from the tap over time"><path d={tap} /></svg>
	<div class="ax"><span>the tap</span><span>peak {(Math.max(...r.sup) * 100).toFixed(1)}% a step</span></div>
	<div class="st-nums">
		<span><b>{r.full}</b>overflowing</span>
		<span><b>{r.wet}</b>wet</span>
		<span><b class:st-hot={r.lost > 0}>{r.lost}</b>gone</span>
		<span><b>{r.first ?? 'never'}</b>step the first one fills</span>
	</div>
	<div class="in">
		<label>leak, % a step<input type="number" inputmode="decimal" min="0" max="20" step="0.1" bind:value={leak} /></label>
		<label>supply, % a step<input type="number" inputmode="decimal" min="0" max="100" step="0.2" bind:value={supply} /></label>
		<label>bonus per full one<input type="number" inputmode="decimal" min="0" max="100" step="0.2" bind:value={bonus} /></label>
		<label>gone after dry for<input type="number" inputmode="numeric" min="0" max="220" step="1" bind:value={dry} /></label>
		<button type="button" onclick={reset}>reset</button>
	</div>
</div>

<style>
	.st-live {
		margin-top: 1.3em;
	}
	.lab {
		width: 100%;
	}
	.ax {
		display: flex;
		justify-content: space-between;
		font-size: 10.5px;
		color: var(--ink-3);
	}
	.ch {
		position: relative;
	}
	.ax:first-of-type,
	.st-bar + .ax {
		margin-top: 12px;
	}
	svg {
		display: block;
		width: 100%;
		height: 250px;
		border-block: 1px solid var(--hair);
	}
	.tap {
		height: 60px;
		margin-top: 8px;
		border-top: 0;
	}
	path {
		fill: none;
		stroke: var(--ink);
		stroke-opacity: 0.3;
		stroke-width: 1.1px;
		vector-effect: non-scaling-stroke;
	}
	.f {
		stroke: var(--st-hot);
		stroke-opacity: 1;
		stroke-width: 1.8px;
	}
	.tap path {
		stroke-opacity: 1;
		fill: var(--ink);
		fill-opacity: 0.08;
	}
	i {
		position: absolute;
		bottom: -8px;
		transform: translateX(-50%);
		font: 12px/16px var(--mono);
		color: var(--ink);
	}
	.in {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(112px, 1fr));
		gap: 10px;
		align-items: end;
		margin-top: 16px;
		padding-top: 14px;
		border-top: 1px solid var(--hair);
	}
	label {
		display: grid;
		gap: 4px;
		font-size: 11px;
		color: var(--ink-3);
	}
	input {
		box-sizing: border-box;
		width: 100%;
		min-height: 38px;
		padding: 6px 8px;
		border: 1px solid var(--rule);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font: 16px/1.4 var(--mono);
	}
	.in button {
		text-align: center;
	}
</style>
