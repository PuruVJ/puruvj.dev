<script lang="ts">
	let { code }: { code: string } = $props();
	let log = $state<{ t: number; s: string; bad: boolean }[]>([]);
	let busy = $state(false);
	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
	async function run() {
		if (busy) return;
		busy = true;
		log = [];
		const t0 = performance.now();
		const note = (s: string, bad = false) => void log.push({ t: Math.round(performance.now() - t0), s, bad });
		const getUserData = async (id: unknown) => (note(`getUserData(${id})`), await wait(400), { id });
		const getPosts = async (u: any) => (note(`getPosts(${u instanceof Promise ? 'Promise' : `user ${u?.id}`})`, u instanceof Promise), await wait(300), []);
		const Async = (async () => {}).constructor as FunctionConstructor;
		try {
			await new Async('getUserData', 'getUsersData', 'getPosts', 'console', code)(getUserData, getUserData, getPosts, { log() {} });
		} catch (e) {
			note(String(e), true);
		}
		busy = false;
	}
</script>

<div class="play">
	<div class="row"><button type="button" onclick={run} disabled={busy}>run it</button></div>
	<ol>{#each log as l}<li class:bad={l.bad}><code><span>{l.t}ms</span>{l.s}</code></li>{/each}</ol>
</div>

<style>
	ol {
		list-style: none;
		margin: 14px 0 0;
		padding: 0;
		min-height: 10.2em;
		font-size: 18px;
		line-height: 1.7;
	}
	span {
		display: inline-block;
		width: 5.2em;
		color: var(--ink-3);
	}
	.bad {
		color: var(--st-hot);
	}
</style>
