<script lang="ts">
	import { blocks } from '#lib/story/source.server.ts';
	import Sum from './Sum.svelte' with { wake: 'visible' };
	const code = blocks('get-to-know-typescript-an-ode-to-typescript').find((b) => /function sum\(a, b\)/.test(b.code))!.code.split('\n').slice(0, 3).join('\n');
</script>

<Sum {code} />
