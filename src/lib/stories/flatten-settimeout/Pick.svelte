<script lang="ts">
	type Row = { c: string; html: string; blank: boolean };
	let { edits }: { edits: { name: string; callbacks: Row[]; flat: Row[] }[] } = $props();
	let k = $state(0);
	const count = (r: Row[], c: string) => r.filter((x) => x.c === c && !x.blank).length;
</script>

<div class="st-live">
	<div class="st-bar">
		{#each edits as e, i}<button type="button" aria-pressed={k === i} onclick={() => (k = i)}>{e.name}</button>{/each}
	</div>
	<div class="st-two two">
		{#each [['callbacks', edits[k].callbacks], ['await waitFor()', edits[k].flat]] as const as [name, rows]}
			<figure class="st-code">
				<figcaption class="mono"><span>{name}</span><b>+{count(rows, '+')} −{count(rows, '-')}</b></figcaption>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div class="scroll" role="region" aria-label="{name}, diff" tabindex="0"><code>{#each rows as r}<span class="l" class:add={r.c === '+'} class:del={r.c === '-'}><i aria-hidden="true">{r.c === '-' ? '−' : r.c}</i>{@html r.html || ' '}
</span>{/each}</code></div>
			</figure>
		{/each}
	</div>
</div>

<style>
	.st-live {
		margin-top: 1.3em;
	}
	.two {
		margin-top: 14px;
		align-items: start;
	}
	.two .st-code .l > i {
		width: 14px;
		margin-right: 8px;
	}
	figcaption b {
		font-weight: 400;
		color: var(--ink);
	}
</style>
