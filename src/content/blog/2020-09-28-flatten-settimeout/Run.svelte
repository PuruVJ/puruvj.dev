<script lang="ts">
	let { nested, helper, flat }: { nested: string; helper: string; flat: string } = $props();
	type Hit = { n: number; t: number; threw: boolean };
	let thr = $state(false);
	let busy = $state(false);
	let a = $state<Hit[]>([]);
	let b = $state<Hit[]>([]);
	let outA = $state('');
	let outB = $state('');
	let stop: (() => void) | null = null;
	const SPAN = 440;

	async function run() {
		if (busy) return;
		busy = true;
		a = [];
		b = [];
		outA = outB = '';
		const bad = thr;
		const mine = new Set<unknown>();
		const onerr = (e: ErrorEvent) => {
			if (!mine.has(e.error)) return;
			e.preventDefault();
			outA += `uncaught: ${e.error.message}\n`;
		};
		addEventListener('error', onerr);
		stop = () => removeEventListener('error', onerr);
		const tasks = (push: (h: Hit) => void) => {
			const t0 = performance.now();
			return [1, 2, 3].map((n) => () => {
				const threw = bad && n === 2;
				push({ n, t: performance.now() - t0, threw });
				if (!threw) return;
				const e = new Error('doTask2 failed');
				mine.add(e);
				throw e;
			});
		};
		const names = ['doTask1', 'doTask2', 'doTask3'];
		const Async = (async () => {}).constructor as FunctionConstructor;
		const one = new Function(...names, nested);
		const two = new Async(...names, helper + '\n' + flat);
		const end = new Promise((r) => setTimeout(r, 560));
		try {
			one(...tasks((h) => a.push(h)));
			outA += 'returned\n';
		} catch (e) {
			outA += `caught: ${(e as Error).message}\n`;
		}
		try {
			await two(...tasks((h) => b.push(h)));
			outB += 'resolved\n';
		} catch (e) {
			outB += `caught: ${(e as Error).message}\n`;
		}
		await end;
		stop();
		stop = null;
		busy = false;
	}
	const leave = () => () => stop?.();
</script>

<div class="st-live" {@attach leave}>
	<div class="st-bar">
		<button type="button" onclick={run}>run both</button>
		<button type="button" aria-pressed={thr} onclick={() => (thr = !thr)}>throw in doTask2()</button>
	</div>
	{#each [['callbacks', a, outA, 'try { callbacks() } catch {}'], ['await', b, outB, 'try { await flat() } catch {}']] as const as [name, hits, out, call]}
		<div class="row">
			<div class="top"><span>{name}</span><code>{call}</code></div>
			<div class="tr" aria-hidden="true">
				{#each [0, 200, 400] as t}<i class="tick" style="left:{(t / SPAN) * 100}%"></i>{/each}
				{#each hits as h}<b class:threw={h.threw} style="left:{Math.min(98, (h.t / SPAN) * 100)}%"><span>{h.t.toFixed(1)}</span></b>{/each}
			</div>
			<div class="st-out">{#each hits as h}<span class="n">doTask{h.n} {h.t.toFixed(1)}ms{h.threw ? ', throws' : ''}</span>{/each}<span class:st-hot={out.includes('uncaught')}>{out}</span></div>
		</div>
	{/each}
</div>

<style>
	.st-live {
		margin-top: 1.3em;
	}
	.row {
		margin-top: 16px;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 2px 14px;
		color: var(--ink-3);
	}
	.top code {
		all: unset;
		font: 12px/1.5 var(--mono);
		color: var(--ink);
	}
	.tr {
		position: relative;
		height: 46px;
		margin-right: 10px;
		border-bottom: 1px solid var(--ink-3);
	}
	.tick {
		position: absolute;
		top: 8px;
		bottom: 0;
		width: 1px;
		background: var(--hair);
	}
	b {
		position: absolute;
		bottom: -5px;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--st-hot);
		border: 2px solid var(--st-hot);
		box-sizing: border-box;
	}
	b.threw {
		background: var(--paper);
	}
	b span {
		position: absolute;
		left: 0;
		bottom: 10px;
		font: 11px/1 var(--mono);
	}
	.st-out {
		min-height: 7.5em;
	}
	.n {
		display: block;
		color: var(--ink-2);
	}
</style>
