<script lang="ts">
	// the post's own numbers, read out of its code and handed to the dock
	import { blocks } from '#lib/story/source.server.ts';
	import Icons from './Icons.svelte' with { wake: 'visible' };
	const code = blocks('macos-dock-animation-svelte')[13].code;
	const sums = code.slice(code.indexOf('const baseWidth'), code.indexOf('let distance'));
	const config = /spring\(baseWidth, (\{[^}]*\})/.exec(code)![1];
	const { baseWidth, distanceInput, widthOutput, spring } = new Function(`${sums}; return { baseWidth, distanceInput, widthOutput, spring: ${config} }`)();
</script>

<Icons {baseWidth} {distanceInput} {widthOutput} {spring} />
