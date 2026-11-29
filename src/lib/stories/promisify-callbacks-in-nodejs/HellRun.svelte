<script lang="ts">
	import Hell from './Hell.svelte' with { wake: 'visible' };
	import data from './runs.json';
	const h = data.hell;
	const s = data.shape[1];
</script>

<Hell deep={s.functions} spaces={s.indent * 2} sloppy={h.sloppy.out} strict={h.strict.out + '\n' + h.strict.error} made={'wrote ' + h.made.join(', ')} by="recorded {data.date}, node {data.node}" />
