<script lang="ts">
	// the post's two snippets, run by the reader
	import { blocks } from '#lib/story/source.server.ts';
	import Run from './Run.svelte' with { wake: 'visible' };
	const all = blocks('flatten-settimeout');
</script>

<Run nested={all[1].code} helper={all[2].code} flat={all[4].code} />
