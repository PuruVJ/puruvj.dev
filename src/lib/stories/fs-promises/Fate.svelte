<script lang="ts">
	import Show from './Show.svelte' with { wake: 'visible' };
	import data from './runs.json';
	let { v }: { v: keyof typeof data.runs } = $props();
	const runs = $derived(Object.entries(data.runs[v]).map(([name, r]) => ({ name, exit: r.exit, caught: r.caught, wrote: r.wrote, out: [r.stdout, r.stderr].filter(Boolean).join('\n') })));
</script>

<Show {runs} by="recorded {data.date}, node {data.node}" />
