<script lang="ts">
	// the post's loop, on the reader's machine: the same class, a million times each
	let out = $state<[number, number] | null>(null);
	let n = $state(1_000_000);
	class T {
		#a = 1;
		#b = 2;
		a = 1;
		b = 2;
		run(n: number): [number, number] {
			let s = 0;
			const t0 = performance.now();
			for (let i = 0; i < n; i++) s += this.#a + this.#b;
			const t1 = performance.now();
			for (let i = 0; i < n; i++) s += this.a + this.b;
			const t2 = performance.now();
			if (s < 0) console.log(s);
			return [t1 - t0, t2 - t1];
		}
	}
	const go = (k: number) => ((n = k), (out = new T().run(k)));
</script>

<div class="play">
	<div class="row">
		<button type="button" onclick={() => go(1_000_000)}>run it a million times</button>
		<button type="button" onclick={() => go(1000)}>only 1000 times</button>
	</div>
	<p class="o"><code><span>Private: {out ? out[0].toFixed(2) : '–'}</span><br />Public: {out ? out[1].toFixed(2) : '–'}</code></p>
</div>

<style>
	.o {
		margin-top: 16px;
		font-size: clamp(24px, 3.4cqi, 38px);
	}
	.o span {
		color: var(--st-hot);
	}
</style>
