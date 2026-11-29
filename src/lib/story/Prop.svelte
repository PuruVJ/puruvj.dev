<script lang="ts">
	// something of clay that belongs to this post, lying there
	let { name }: { name: string } = $props();
</script>

<i class="clay cut-prop" style="--day: url(/clay/props/{name}.webp); --night: url(/clay/props/{name}-dark.webp)" aria-hidden="true"></i>
