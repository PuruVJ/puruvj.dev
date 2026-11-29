<script lang="ts">
	// the post's two snippets, run. what the post leaves out (the two calls) is made up here
	import { blocks } from '#lib/story/source.server.ts';
	import Log from './Log.svelte' with { wake: 'visible' };
	const all = blocks('chaining-promises-array-methods');
	let { n }: { n: number } = $props();
</script>

<Log code={all[n].code} />
