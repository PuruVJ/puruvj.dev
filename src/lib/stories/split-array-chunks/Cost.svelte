<script lang="ts">
	// the post's own function, timed
	import { fences } from '../fences.server.ts';
	import Time from './Time.svelte' with { wake: 'visible' };
	const code = fences('split-array-chunks')[3].code;
</script>

<Time {code} />
