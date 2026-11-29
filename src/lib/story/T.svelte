<script lang="ts">
	// a sentence of the post's, pointed at by how it starts
	import { getContext } from 'svelte';
	import { sentence, title as title_of } from './source.server.ts';
	let { q, to, title = false }: { q?: string; to?: string; title?: boolean } = $props();
	const slug = getContext<string>('post');
</script>

{@html title ? title_of(slug) : sentence(slug, q!, to)}
