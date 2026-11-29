<script lang="ts">
	import { Spy, fmt } from './spy.ts';
	let { code }: { code: string } = $props();
	type Step = { took: string; left: string };
	let n = $state(5);
	let clone = $state(true);
	const LIST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
	// `clone` off takes the post's line apart: items is the list itself
	const src = $derived(clone ? code : code.replace('[...arr]', 'arr'));

	const r = $derived.by(() => {
		const steps: Step[] = [];
		const list = [...LIST];
		// the function works on an array that writes down every splice
		const spy = (a: unknown[]) => {
			const s = Spy.from(a) as Spy;
			s.log = steps;
			return s;
		};
		const arr: unknown[] = clone ? list : spy(list);
		const spied = src.replace('[...arr]', 'spy(arr)');
		try {
			const out = new Function('spy', spied + '\nreturn chunks')(spy)(arr, n) as unknown[][];
			return { steps, out: `[${out.map(fmt).join(', ')}]`, after: fmt([...arr]), got: out.flat().length, size: String(out.length), error: '' };
		} catch (e) {
			return { steps, out: '', after: fmt([...arr]), got: 0, size: '–', error: String(e) };
		}
	});
</script>

<div class="st-live">
	<div class="st-bar">
		<span>n</span>
		{#each [5, 4, 1, 1.5, 0] as x}<button type="button" aria-pressed={n === x} onclick={() => (n = x)}>{x}</button>{/each}
		<button type="button" aria-pressed={!clone} onclick={() => (clone = !clone)}>without the clone</button>
	</div>
	<div class="t">
		<div class="th"><span>splice(0, {n})</span><span>items after</span></div>
		{#each r.steps as s}<div><span>{s.took}</span><span>{s.left}</span></div>{:else}<div class="st-hot">{r.error}</div>{/each}
	</div>
	<div class="st-nums">
		<span><b>{r.size}</b>chunks</span>
		<span><b class:st-hot={r.got !== 12}>{r.got}</b>of 12 items kept</span>
	</div>
	<div class="st-out">list afterwards: <span class:st-hot={r.after === '[]'}>{r.after}</span></div>
</div>

<style>
	.st-live {
		hanging-punctuation: none;
	}
	.t {
		margin-top: 12px;
		color: var(--ink);
	}
	.t > div {
		padding: 4px 0;
		border-bottom: 1px solid var(--hair);
	}
	.t > div:not(.st-hot) {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}
	.t > .th {
		color: var(--ink-3);
	}
	.t .st-hot {
		color: var(--st-hot);
	}
</style>
