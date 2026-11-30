<script lang="ts">
	// where a design stands on the site: full width under the header, in the hour the reader has
	import { setContext, type Snippet } from 'svelte';
	let { slug, children }: { slug: string; children: Snippet } = $props();
	// svelte-ignore state_referenced_locally
	setContext('post', slug);
</script>

<article class="cut"><div class="cut-in">{@render children()}</div></article>
