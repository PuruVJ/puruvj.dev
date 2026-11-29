<script lang="ts">
	import { Interval as effect } from './effect.svelte.js';
	import { Interval as step1 } from './step1.svelte.js';
	import { Interval as step2 } from './step2.svelte.js';
	import { Interval as step3 } from './step3.svelte.js';
	import { Interval as step4 } from './step4.svelte.js';
	import { Interval as fixed } from './fixed.svelte.js';
	import { rig } from './rig.svelte.js';

	let { kind }: { kind: 'effect' | 'step1' | 'step2' | 'step3' | 'step4' | 'fixed' } = $props();
	const ALL = { effect, step1, step2, step3, step4, fixed };
	const SPAN = 6000;
	let speed = $state(1000);
	let mounted = $state(false);
	let live = $state(0);
	let made = $state(0);
	let gap = $state('–');
	let ticks = $state<number[]>([]);
	let r: any = null;
	let gone: any = null;
	let t0 = 0;
	let last = 0;
	let idle = 0;

	function tick() {
		const n = performance.now();
		gap = last ? String(Math.round(n - last)) : '–';
		last = n;
		if (n - t0 > SPAN) (t0 = n), (ticks = []);
		ticks.push(n - t0);
		live = r?.live ?? live;
	}
	function on() {
		clearTimeout(idle);
		idle = window.setTimeout(off, 30_000);
		if (r) return;
		gone?.kill();
		r = rig(ALL[kind], kind, tick);
		t0 = performance.now();
		last = 0;
		ticks = [];
		mounted = true;
	}
	function off() {
		clearTimeout(idle);
		if (!r) return;
		made = r.made;
		r.stop();
		gone = r;
		r = null;
		mounted = false;
		// what is still running once it has unmounted (and then, for the reader's sake, stopped)
		setTimeout(() => (live = gone?.live ?? 0), 60);
		setTimeout(() => gone?.kill(), 20_000);
	}
	function set() {
		on();
		r.set(speed);
		live = r.live;
		made = r.made;
	}
	const leave = () => () => {
		clearTimeout(idle);
		r?.kill();
		gone?.kill();
	};
</script>

<div class="st-live" {@attach leave}>
	<div class="st-bar">
		<label>speed <input type="range" min="100" max="2000" step="20" bind:value={speed} oninput={set} aria-label="speed" /></label>
		<span class="v">{speed}ms</span>
		<button type="button" onclick={() => (mounted ? off() : set())}>{mounted ? 'unmount' : 'mount'}</button>
	</div>
	<svg viewBox="0 0 600 42" preserveAspectRatio="none" aria-hidden="true">
		<path class="base" d="M0 41.5H600" />
		<path d={ticks.map((t) => `M${((t / SPAN) * 598 + 1).toFixed(1)} 41V10`).join('')} />
	</svg>
	<div class="st-nums">
		<span><b class:st-hot={live > 1 || (!mounted && live > 0)}>{live}</b>timers running</span>
		<span><b>{made}</b>created</span>
		<span><b>{gap}</b>ms, last gap</span>
	</div>
</div>

<style>
	.v {
		min-width: 52px;
	}
	button {
		margin-left: auto;
	}
	svg {
		display: block;
		width: 100%;
		height: 42px;
		margin-top: 12px;
	}
	path {
		stroke: var(--st-hot);
		stroke-width: 1.4px;
		vector-effect: non-scaling-stroke;
		fill: none;
	}
	.base {
		stroke: var(--ink);
		stroke-opacity: 0.3;
		stroke-width: 1px;
	}
</style>
