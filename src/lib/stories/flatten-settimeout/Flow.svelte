<script lang="ts">
	// a snippet of the post with the path its execution took drawn through its lines (recorded by record.mjs)
	import { fences } from '../fences.server.ts';
	import { lines } from '../shiki.server.ts';
	import flow from './flow.json';

	let { n }: { n: 1 | 4 } = $props();
	const H = 22;
	const X = 56;
	const rows = $derived(await (async (n) => lines(fences('flatten-settimeout')[n].code, 'js'))(n));
	const f = $derived(flow[n]);
	const path = $derived.by(() => {
		let lane = 0;
		const y = (l: number) => l * H + H / 2;
		return f.stops.slice(1).map((s, i) => {
			const a = y(f.stops[i].line);
			const b = y(s.line);
			const far = Math.abs(b - a) > 2 * H || b < a;
			if (!s.waited || !far) return { w: s.waited, d: `M${X} ${a}V${b}` };
			const x = X - 16 - 13 * lane++;
			const d = b < a ? -6 : 6;
			return { w: true, d: `M${X} ${a}H${x + 6}Q${x} ${a} ${x} ${a + d}V${b - d}Q${x} ${b} ${x + 6} ${b}H${X}` };
		});
	});
</script>

<figure class="st-code flow">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" aria-label="code" tabindex="0">
		<code>{#each rows as r, i}<span class="l"><i aria-hidden="true">{i + 1}</i>{@html r || ' '}
</span>{/each}<svg height={rows.length * H} aria-hidden="true">{#each path as p}<path class:w={p.w} d={p.d} />{/each}{#each f.stops as s}<circle cx={X} cy={s.line * H + H / 2} r="3.4" />{/each}</svg></code>
	</div>
	<figcaption class="mono"><span>line: the order it runs in, dashed: waiting</span><span>goes back up {f.back}×, {f.deep} deep</span></figcaption>
</figure>

<style>
	.st-code.flow code {
		position: relative;
		line-height: 22px;
	}
	.flow .l {
		height: 22px;
	}
	.st-code.flow .l > i {
		margin-right: 74px;
	}
	svg {
		position: absolute;
		left: 30px;
		top: 0;
		width: 74px;
		overflow: visible;
	}
	path {
		fill: none;
		stroke: var(--st-hot);
		stroke-width: 1.6;
	}
	.w {
		stroke-dasharray: 2 4;
		stroke-width: 1.4;
	}
	circle {
		fill: var(--st-hot);
	}
	.flow figcaption {
		border-bottom: 0;
		border-top: 1px solid var(--hair);
		flex-wrap: wrap;
	}
	@media (max-width: 760px) {
		.st-code.flow .l > i {
			margin-right: 68px;
		}
		svg {
			left: 18px;
		}
	}
</style>
