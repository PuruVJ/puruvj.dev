<script lang="ts">
	// the post's own Interval (step 4), and its live example. every tick is drawn where it fell in six seconds
	import { untrack } from 'svelte';
	import { Interval } from './interval.svelte.js';
	const SPAN = 6000;
	let speed = $state(700);
	let mode = $state<'fast' | 'slow' | 'reactive'>('reactive');
	const interval = new Interval(() => speed);
	let ticks = $state<number[]>([]);
	let time = $state('');
	let t0 = 0;
	$effect(() => {
		time = (interval.current as Date).toLocaleTimeString();
		const t = performance.now();
		const fresh = !t0 || t - t0 > SPAN;
		if (fresh) t0 = t;
		ticks = [...(fresh ? [] : untrack(() => ticks)), (t - t0) / SPAN];
	});
	function set(m: typeof mode) {
		mode = m;
		(interval as any).duration = m === 'fast' ? 100 : m === 'slow' ? 2000 : () => speed;
	}
</script>

<div class="play">
	<p class="now"><code>Current time: {time}</code></p>
	<div class="tape" aria-hidden="true">{#each ticks as t}<i style="left:{t * 100}%"></i>{/each}</div>
	<div class="row">
		<button type="button" aria-pressed={mode === 'fast'} onclick={() => set('fast')}>Fast (100ms)</button>
		<button type="button" aria-pressed={mode === 'slow'} onclick={() => set('slow')}>Slow (2000ms)</button>
		<button type="button" aria-pressed={mode === 'reactive'} onclick={() => set('reactive')}>Reactive to slider</button>
		<label><code>Speed:</code> <input type="range" min="100" max="2000" bind:value={speed} /> <code>{speed}ms</code></label>
	</div>
</div>

<style>
	.tape {
		position: relative;
		height: clamp(64px, 9cqi, 110px);
		margin-block: 14px 22px;
	}
	.tape i {
		position: absolute;
		inset-block: 0;
		width: 4px;
		background: var(--st-hot);
	}
	.now {
		margin: 0;
		font-size: 22px;
		min-height: 1.5em;
	}
</style>
