<script lang="ts">
	// the three edits, diffed and coloured on the server
	import { fences } from '../fences.server.ts';
	import { lines } from '../shiki.server.ts';
	import { diff } from '../diff.ts';
	import Pick from './Pick.svelte' with { wake: 'visible' };

	const nest = (o: number[]) => {
		const L = [`doTask${o[0]}();`];
		o.slice(1).forEach((t, k) => L.push('', '  '.repeat(k) + 'setTimeout(() => {', '  '.repeat(k) + `  doTask${t}();`));
		for (let k = o.length - 2; k >= 0; k--) L.push('  '.repeat(k) + '}, 200);');
		return L.join('\n');
	};
	const flat = (o: number[]) => o.map((t) => `doTask${t}();`).join('\n\nawait waitFor(200);\n\n');
	const all = fences('flatten-settimeout');
	// what the edits start from is the post's own code
	if (nest([1, 2, 3]) !== all[1].code || flat([1, 2, 3]) !== all[4].code) throw new Error('flatten-settimeout: the post changed');
	const EDITS: [string, number[]][] = [['add Task #4', [1, 2, 3, 4]], ['swap 2 and 3', [1, 3, 2]], ['remove Task #2', [1, 3]]];
	async function build(from: string, to: string) {
		const [a, b] = [await lines(from, 'js'), await lines(to, 'js')];
		let i = 0;
		let j = 0;
		return diff(from, to).map((r) => {
			const html = r.c === '-' ? a[j] : b[i];
			if (r.c !== '-') i++;
			if (r.c !== '+') j++;
			return { c: r.c as string, html, blank: !r.text };
		});
	}
	const edits = await Promise.all(EDITS.map(async ([name, o]) => ({ name, callbacks: await build(all[1].code, nest(o)), flat: await build(all[4].code, flat(o)) })));
</script>

<Pick {edits} />
