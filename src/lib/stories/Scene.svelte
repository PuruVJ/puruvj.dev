<script lang="ts">
	// one step of a story: what is said on the left, what shows it on the right
	import type { Snippet } from 'svelte';
	let { children }: { children: Snippet } = $props();
</script>

<section class="scene">{@render children()}</section>
