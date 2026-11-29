<script lang="ts">
	// the numbers of the post: thirteen, fifteen and nineteen commits, and the two that were meant
	const piles = [
		['the one before', 13],
		['the previous PR', 15],
		['this PR', 19],
	] as const;
</script>

<div class="piles">
	{#each piles as [name, n]}
		<div>
			{#each { length: n } as _, i}<i class:mine={n === 19 && i < 2} aria-hidden="true">commit</i>{/each}
			<p><b>{n}</b> commits in {name}</p>
		</div>
	{/each}
</div>
