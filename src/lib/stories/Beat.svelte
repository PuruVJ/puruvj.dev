<script lang="ts">
	// a sentence of the post's, said large: where the story opens, turns or ends
	import type { Snippet } from 'svelte';
	let { children }: { children: Snippet } = $props();
</script>

<p class="st-beat">{@render children()}</p>
