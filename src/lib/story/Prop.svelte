<script lang="ts">
	// something of clay that belongs to this post, lying there. it is often the biggest thing on the
	// first screen, and as a css background the browser would find it late: the page asks for it up
	// front, the shot for the system's look, before anything else is fetched
	let { name, lead = true }: { name: string; lead?: boolean } = $props();
	const day = $derived(`/clay/props/${name}.webp`);
	const night = $derived(`/clay/props/${name}-dark.webp`);
</script>

<svelte:head>
	{#if lead}
		<link rel="preload" as="image" href={day} fetchpriority="high" media="(prefers-color-scheme: light)" />
		<link rel="preload" as="image" href={night} fetchpriority="high" media="(prefers-color-scheme: dark)" />
	{/if}
</svelte:head>

<i class="clay cut-prop" style="--day: url({day}); --night: url({night})" aria-hidden="true"></i>
