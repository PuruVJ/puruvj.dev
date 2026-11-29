<script lang="ts">
	let { code, stubs, strictly = false, alias = false }: { code: string; stubs: string; strictly?: boolean; alias?: boolean } = $props();
	type Call = { fn: string; arg: string; a: number; b: number; bad: boolean };
	let calls = $state<Call[]>([]);
	let out = $state<{ text: string; hot?: boolean }[]>([]);
	let total = $state('–');
	let busy = $state(false);
	let strict = $state(false);
	let named = $state(false);
	let off: (() => void) | null = null;
	const SPAN = 1100;

	// a Promise is not looked into: that would count as handling it, and its error would go unreported
	function show(v: unknown): string {
		if (v instanceof Promise) return 'Promise';
		if (Array.isArray(v)) return `[${v.map(show).join(', ')}]`;
		if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${typeof x === 'string' ? `'${x}'` : x}`).join(', ')} }`;
		return typeof v === 'string' ? `'${v}'` : String(v);
	}
	async function run() {
		if (busy) return;
		busy = true;
		calls = [];
		out = [];
		total = '–';
		const mine = new Set<unknown>();
		const onbad = (e: PromiseRejectionEvent) => {
			if (!mine.has(e.reason)) return;
			e.preventDefault();
			out.push({ text: `Uncaught (in promise) ${e.reason}`, hot: true });
		};
		addEventListener('unhandledrejection', onbad);
		off = () => removeEventListener('unhandledrejection', onbad);
		const real = new Function('strict', stubs + '\nreturn { getUserData, getPosts }')(strict) as Record<string, (x: unknown) => Promise<unknown>>;
		const t0 = performance.now();
		const open: Promise<unknown>[] = [];
		// writes down when each call starts and ends, and what it was given
		const spy = (fn: string) => (x: unknown) => {
			const at = calls.push({ fn, arg: x instanceof Promise ? 'Promise' : typeof x === 'object' ? `user ${(x as any)?.id}` : String(x), a: performance.now() - t0, b: 0, bad: x instanceof Promise }) - 1;
			const p = real[fn](x);
			const done = () => void (calls[at].b = performance.now() - t0);
			open.push(p.then(done, (e) => (mine.add(e), done())));
			return p;
		};
		const fake = { log: (v: unknown) => void out.push({ text: show(v) }) };
		const Async = (async () => {}).constructor as FunctionConstructor;
		const names = ['getUserData', 'getPosts', 'console', ...(named ? ['getUsersData'] : [])];
		try {
			const v = await new Async(...names, code + '\nreturn typeof usersPosts === "undefined" ? undefined : usersPosts;')(spy('getUserData'), spy('getPosts'), fake, spy('getUserData'));
			if (v !== undefined) out.push({ text: show(v) });
		} catch (e) {
			out.push({ text: String(e), hot: true });
		}
		// what it left running
		for (let n = -1; n !== open.length; ) (n = open.length), await Promise.all(open);
		await new Promise((r) => setTimeout(r, 40));
		if (calls.length) total = String(Math.round(Math.max(...calls.map((c) => c.b))));
		off();
		off = null;
		busy = false;
	}
	const leave = () => () => off?.();
</script>

<div class="st-live" {@attach leave}>
	<div class="st-bar">
		<button type="button" onclick={run}>run</button>
		{#if strictly}<button type="button" aria-pressed={strict} onclick={() => (strict = !strict)}>strict</button>{/if}
		{#if alias}<button type="button" aria-pressed={named} onclick={() => (named = !named)}>getUsersData = getUserData</button>{/if}
	</div>
	<div class="g">
		{#each calls as c}
			<div class="r"><span class:st-hot={c.bad}>{c.fn}({c.arg})</span><div><i class:p={c.fn === 'getPosts'} class:bad={c.bad} style="left:{(c.a / SPAN) * 100}%;width:{((Math.max(c.b, c.a) - c.a) / SPAN) * 100}%"></i></div></div>
		{/each}
	</div>
	<div class="st-nums"><span><b>{total}</b>ms</span><span><b>{calls.length}</b>calls</span><span><b class:st-hot={calls.some((c) => c.bad)}>{calls.filter((c) => c.bad).length}</b>given a Promise</span></div>
	<div class="st-out">{#each out as o}<div class:st-hot={o.hot}>{o.text}</div>{/each}</div>
</div>

<style>
	.g {
		margin-top: 12px;
		min-height: 120px;
		background: repeating-linear-gradient(transparent 0 19px, var(--hair) 19px 20px);
	}
	.r {
		display: grid;
		grid-template-columns: 148px minmax(0, 1fr);
		gap: 10px;
		height: 20px;
		font-size: 11px;
	}
	.r > div {
		position: relative;
		border-left: 1px solid var(--ink-3);
	}
	.r i {
		position: absolute;
		top: 6px;
		bottom: 5px;
		min-width: 2px;
		background: var(--ink);
	}
	.r i.p {
		background: var(--ink-3);
	}
	.r i.bad {
		background: var(--st-hot);
	}
	.st-out {
		min-height: 3em;
		hanging-punctuation: none;
	}
</style>
