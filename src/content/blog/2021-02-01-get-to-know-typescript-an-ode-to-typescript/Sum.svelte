<script lang="ts">
	// the post's sum(), and an input.value, which is always a string
	let { code }: { code: string } = $props();
	let a = $state('2');
	let b = $state('8');
	const sum = $derived(new Function(code + '\nreturn sum')() as (a: unknown, b: unknown) => unknown);
</script>

<div class="sum">
	<code>'<input inputmode="numeric" maxlength="3" aria-label="a" bind:value={a} />' + '<input inputmode="numeric" maxlength="3" aria-label="b" bind:value={b} />' = '{sum(a, b)}'</code>
</div>

<style>
	.sum {
		margin-block: 26px; text-align: center;
		font: 400 min(5.4cqi, 40px) / 1.2 var(--mono);
		letter-spacing: -0.05em;
		color: var(--st-hot);
		white-space: nowrap;
	}
	input {
		all: unset;
		field-sizing: content;
		min-width: 1ch;
		max-width: 3ch;
		width: 2ch;
		text-align: center;
		border-bottom: 2px dotted currentColor;
	}
	@supports (field-sizing: content) {
		input {
			width: auto;
		}
	}
	input:focus-visible {
		border-bottom-style: solid;
	}
</style>
