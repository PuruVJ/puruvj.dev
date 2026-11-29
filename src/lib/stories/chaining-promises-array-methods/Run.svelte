<script lang="ts">
	// one of the post's snippets, from its own text, ready to run
	import { fences } from '../fences.server.ts';
	import Rig from './Rig.svelte' with { wake: 'visible' };
	import stubs from './stubs.txt?raw';
	let { n, code }: { n?: number; code?: string } = $props();
	const src = $derived(code ?? fences('chaining-promises-array-methods')[n!].code);
</script>

<Rig code={src} {stubs} strictly={n === 6} alias={n === 8} />
