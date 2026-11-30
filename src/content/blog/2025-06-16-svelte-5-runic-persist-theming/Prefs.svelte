<script lang="ts">
	// the post's promise, kept: written to localStorage, read back on a reload, followed in every other tab, and a bad value is thrown out
	const KEY = 'demo:preferences';
	type P = { theme: 'light' | 'dark'; sidebar: 'open' | 'closed' };
	const FIRST: P = { theme: 'light', sidebar: 'open' };
	let p = $state<P>(FIRST);
	let said = $state('');
	function read(raw: string | null) {
		try {
			const v = JSON.parse(raw ?? 'null');
			if (v && ['light', 'dark'].includes(v.theme) && ['open', 'closed'].includes(v.sidebar)) return (p = v);
		} catch {}
		p = FIRST;
	}
	const store = (v: string) => {
		try {
			localStorage.setItem(KEY, v);
		} catch {}
	};
	const start = () => {
		try {
			read(localStorage.getItem(KEY));
		} catch {}
		const on = (e: StorageEvent) => e.key === KEY && (read(e.newValue), (said = 'from your other tab'));
		addEventListener('storage', on);
		return () => removeEventListener('storage', on);
	};
	const set = (v: P) => ((p = v), (said = ''), store(JSON.stringify(v)));
	function mess() {
		store('{"theme":"banana"}');
		read(localStorage.getItem(KEY));
		store(JSON.stringify(p));
		said = 'invalid, so back to defaults';
	}
</script>

<div class="play" {@attach start}>
	<p class="o"><code>userPrefs.current = {'{'} theme: <b>'{p.theme}'</b>, sidebar: <b>'{p.sidebar}'</b> {'}'};</code></p>
	<div class="row">
		<button type="button" onclick={() => set({ ...p, theme: p.theme === 'light' ? 'dark' : 'light' })}>theme</button>
		<button type="button" onclick={() => set({ ...p, sidebar: p.sidebar === 'open' ? 'closed' : 'open' })}>sidebar</button>
		<button type="button" onclick={mess}>mess with localStorage manually</button>
		<code>{said || 'reload, or open this page in another tab'}</code>
	</div>
</div>

<style>
	.o {
		max-width: none;
		margin-bottom: 14px;
		font-size: clamp(16px, 2.5cqi, 27px);
	}
	.o b {
		font-weight: 400;
		color: var(--st-hot);
	}
</style>
