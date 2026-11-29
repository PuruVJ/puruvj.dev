<script lang="ts">
	// a car on the page's own thread. give the thread something heavy and the car stops; give it to a worker and it does not
	const HEAVY = 'const t = Date.now(); while (Date.now() - t < 2500);';
	let busy = $state<'' | 'here' | 'worker'>('');
	let car: HTMLElement;
	const drive = () => {
		let raf = 0;
		let x = 0;
		let was = performance.now();
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const step = (now: number) => {
			x = (x + Math.min(60, now - was) / (still ? 9000 : 3600)) % 1;
			was = now;
			car.style.left = `${x * 100}%`;
			raf = requestAnimationFrame(step);
		};
		raf = requestAnimationFrame(step);
		return () => cancelAnimationFrame(raf);
	};
	function here() {
		busy = 'here';
		// let the button be drawn pressed before the thread is gone
		requestAnimationFrame(() => setTimeout(() => (new Function(HEAVY)(), (busy = '')), 30));
	}
	function worker() {
		busy = 'worker';
		const url = URL.createObjectURL(new Blob([`onmessage = () => { ${HEAVY} postMessage('done') }`]));
		const w = new Worker(url);
		w.onmessage = () => (w.terminate(), URL.revokeObjectURL(url), (busy = ''));
		w.postMessage('go');
	}
</script>

<div class="play" {@attach drive}>
	<div class="road" aria-hidden="true"><i bind:this={car}></i></div>
	{#if busy === 'worker'}<div class="road two" aria-hidden="true"><b></b></div>{/if}
	<div class="row">
		<button type="button" disabled={!!busy} aria-pressed={busy === 'here'} onclick={here}>something heavy, on this lane</button>
		<button type="button" disabled={!!busy} aria-pressed={busy === 'worker'} onclick={worker}>something heavy, on another lane</button>
	</div>
</div>

<style>
	.play {
		width: 100%;
		margin-block: 30px;
	}
	.road {
		position: relative;
		height: 46px;
		margin-bottom: 18px;
		overflow: clip;
		background: radial-gradient(circle at 50% 100%, var(--ink-3) 1px, transparent 1.5px) 0 100% / 18px 3px repeat-x;
	}
	.road i {
		position: absolute;
		bottom: 9px;
		width: 64px;
		height: 24px;
		margin-left: -32px;
		border-radius: 14px 18px 6px 6px;
		background: var(--st-hot);
	}
	.two b {
		position: absolute;
		left: 40%;
		bottom: 9px;
		width: 96px;
		height: 30px;
		border-radius: 8px 10px 4px 4px;
		background: var(--ink);
	}
</style>
