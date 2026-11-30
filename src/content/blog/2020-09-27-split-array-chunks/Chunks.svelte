<script lang="ts">
	// the post's function, run as it is
	import { blocks } from '#lib/story/source.server.ts';
	import Rows from './Rows.svelte' with { wake: 'visible' };
	const code = blocks('split-array-chunks')[3].code;
</script>

<Rows {code} />
