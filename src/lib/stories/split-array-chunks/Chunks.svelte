<script lang="ts">
	// the post's own function, from its own text
	import { fences } from '../fences.server.ts';
	import Try from './Try.svelte' with { wake: 'visible' };
	const code = fences('split-array-chunks')[3].code;
</script>

<Try {code} />
