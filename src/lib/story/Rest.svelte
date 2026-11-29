<script lang="ts">
	// a stretch of the post as it is written, from the piece that starts with `from` through the one that starts
	// with `to`. a listing or a picture is pointed at by number: "code 3", "img 1"
	import { getContext } from 'svelte';
	import { whole } from './whole.server.ts';
	let { from, to = from }: { from: string; to?: string } = $props();
	const slug = getContext<string>('post');
	const plain = (t: string) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
	async function cut(from: string, to: string) {
		const all = await whole(slug);
		const at = (q: string, after = 0) => {
			const m = /^(code|img) (\d+)$/.exec(q);
			const of = (p: (typeof all)[number]) => (m![1] === 'code' ? p.html.includes('<pre') : !p.html.includes('<pre') && /<(img|picture|video)\b/.test(p.html));
			const hits = m ? [all.filter(of)[+m[2]]].filter(Boolean) : all.filter((p, i) => i >= after && plain(p.text).startsWith(plain(q)));
			if (hits.length !== 1) throw new Error(`${slug}: ${hits.length} pieces start with "${q}", not one`);
			return all.indexOf(hits[0]);
		};
		const a = at(from);
		const b = at(to);
		if (b < a) throw new Error(`${slug}: "${to}" comes before "${from}"`);
		return all.slice(a, b + 1).map((p) => p.html).join('\n');
	}
	const html = $derived(await cut(from, to));
</script>

<div class="rest prose">{@html html}</div>
