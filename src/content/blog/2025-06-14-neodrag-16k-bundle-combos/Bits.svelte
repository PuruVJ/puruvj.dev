<script lang="ts">
	// fourteen plugins, fourteen bits. flip any: the mask, and its dot among the 16,384, follow
	let { names }: { names: string[] } = $props();
	let mask = $state(181);
	const on = (i: number) => (mask >> (13 - i)) & 1;
	const parts = $derived(names.map((_, i) => 13 - i).filter((b) => (mask >> b) & 1).reverse().map((b) => 1 << b));
	const flip = (i: number) => {
		mask ^= 1 << (13 - i);
		const dot = document.querySelector<HTMLElement>('.dots i');
		dot?.style.setProperty('left', `calc(var(--d) * ${mask % 128} - 3px)`);
		dot?.style.setProperty('top', `calc(var(--d) * ${Math.floor(mask / 128)} - 3px)`);
	};
</script>

<div class="bits">
	{#each names as name, i}<button type="button" class:on={on(i)} aria-pressed={!!on(i)} onclick={() => flip(i)}><b>{on(i)}</b><i>{name}</i></button>{/each}
</div>
<p class="sum"><code>Final bitmask: {parts.length > 1 ? parts.join(' + ') + ' = ' : ''}{mask}</code></p>

<style>
	.bits {
		display: grid;
		grid-template-columns: repeat(14, minmax(0, 1fr));
		margin: 34px 0 22px;
	}
	button {
		all: unset;
		display: flex;
		flex-direction: column;
		align-items: center;
		cursor: pointer;
		color: var(--ink-3);
	}
	button:hover {
		color: var(--ink);
	}
	button.on {
		color: var(--st-hot);
	}
	button:focus-visible {
		outline: 2px solid var(--ink);
	}
	b {
		font: 500 calc(var(--w) / 14 * 1.4) / 1 var(--mono);
		letter-spacing: -0.06em;
	}
	i {
		margin-top: 6px;
		font: 400 clamp(12px, 1.5cqi, 17px) / 1.1 var(--mono);
		letter-spacing: -0.03em;
		writing-mode: vertical-rl;
	}
	.sum {
		margin: 0 0 18px;
		max-width: none;
		font-size: clamp(19px, 2.6cqi, 30px);
		min-height: 1.5em;
	}
</style>
