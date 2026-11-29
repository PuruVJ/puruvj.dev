<script lang="ts">
	import Post from '../+page.svelte';
	let { data } = $props();
</script>

<Post {data} />
