<script lang="ts">
	let { deep, spaces, sloppy, strict, made, by }: { deep: number; spaces: number; sloppy: string; strict: string; made: string; by: string } = $props();
	let s = $state(false);
</script>

<div class="st-live">
	<div class="st-bar">
		<button type="button" aria-pressed={!s} onclick={() => (s = false)}>sloppy</button>
		<button type="button" aria-pressed={s} onclick={() => (s = true)}>'use strict'</button>
	</div>
	<div class="st-nums">
		<span><b>{deep}</b>functions deep</span>
		<span><b>{spaces}</b>spaces in</span>
		<span><b class:st-hot={s}>{s ? 1 : 0}</b>exit code</span>
	</div>
	<div class="st-out" class:st-hot={s}>{s ? strict : sloppy + '\n' + made}</div>
	<div class="by">{by}, gm: a stand-in over sharp, one 400x200 jpg, widths [100, 200]</div>
</div>

<style>
	.st-out {
		min-height: 9em;
	}
	.by {
		margin-top: 8px;
		font-size: 10.5px;
		color: var(--ink-3);
	}
</style>
