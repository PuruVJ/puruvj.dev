<script lang="ts">
	import Soon from '#lib/components/Soon.svelte';
	import { Region } from 'ogygia';
	import Shell from '#lib/components/Shell.svelte';
	import { short, full } from '#lib/numbers.ts';
	import { CAREER, span } from '#lib/career.ts';
	import Graph from '#lib/stats/Graph.svelte' with { wake: 'visible' };

	let { data } = $props();
	const s = $derived(data.stats);
	const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

	// the axis under every row: 2021 to the end of this year
	const now = new Date();
	const A = Date.UTC(2021, 0, 1);
	const B = Date.UTC(now.getUTCFullYear() + 1, 0, 1);
	const at = (ym: string | null) => {
		const t = ym ? Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1) : now.getTime();
		return ((t - A) / (B - A)) * 100;
	};
	const years = Array.from({ length: now.getUTCFullYear() - 2021 + 1 }, (_, i) => 2021 + i);
	const months = (j: (typeof CAREER)[number]) => {
		const [y1, m1] = j.from.split('-').map(Number);
		const end = j.to ? j.to.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
		const n = (end[0] - y1) * 12 + (end[1] - m1) + 1;
		return n < 12 ? `${n} mo` : `${Math.floor(n / 12)} yr${n % 12 ? ` ${n % 12} mo` : ''}`;
	};
</script>

<Shell
	here="/work"
	title="work · puru vijayvargia"
	description="what i make and where i've worked: ogygia, neosanitize, heisenbench, neotraverse, neodrag, macos web, their npm downloads and github stars, and every job."
	md="/work.md"
>
	<header class="b intro">
		<div class="h"><span>work</span><a href="/resume.pdf">resume.pdf ↗</a></div>
		<h1 class="display">work</h1>
		<p class="lede">the libraries and sites i have made, and one framework. then the numbers, and where i've worked.</p>
	</header>
	<!-- what is on this page, each line a way down to it -->
	<aside class="b index" aria-label="on this page">
		<div class="h"><span>on this page</span></div>
		<ol class="toc">
			<li><a href="#projects"><b class="num">{data.items.length + 1}</b><span>projects</span></a></li>
			<li><a href="#numbers"><b class="num">{s?.npm ? short(s.npm.total) : '–'}</b><span>npm downloads</span></a></li>
			<li><a href="#career"><b class="num">{CAREER.length}</b><span>jobs</span></a></li>
		</ol>
		<i class="clay computer" aria-hidden="true"></i>
	</aside>

	<!-- the next thing, before it has a name -->
	<article class="b proj soon" id="projects">
		<div class="h">
			<span>2027</span>
			<span>soon</span>
		</div>
		<h2><Soon><span class="redact" title="not yet">██████████</span></Soon></h2>
		<p class="tag">coming soon. a new library, in the works.</p>
		<div class="foot">
			<p class="stack mono">more when it ships</p>
		</div>
	</article>

	{#each data.items as p, i (p.slug)}
		<article class="b proj" class:lead={i < 3}>
			<div class="h">
				<span>{p.started.slice(0, 4)}</span>
				<a href={p.url}>{host(p.url)} ↗</a>
			</div>
			<h2><a href={p.url}>{p.title}</a></h2>
			<p class="tag">{p.tagline}</p>
			{#if p.body}
				<div class="desc"><Region of={p.body} /></div>
			{/if}
			<div class="foot">
				<dl class="nums">
					{#if p.downloads}
						<div><dt class="num">{short(p.downloads)}</dt><dd>downloads</dd></div>
					{/if}
					{#if p.stars}
						<div><dt class="num">{short(p.stars)}</dt><dd>stars</dd></div>
					{/if}
				</dl>
				<p class="stack mono">{p.stack.replaceAll(',', ' ·')}</p>
				<div class="links mono">
					<a href={p.repo.url}>source ↗</a>
					{#if p.npm}<a href={p.npm}>npm ↗</a>{/if}
				</div>
			</div>
		</article>
	{/each}

	<!-- the numbers: every download, every star -->
	<header class="b hero" id="numbers">
		<div class="h">
			<span>npm downloads, all time</span>
			<span>{data.packages} packages</span>
		</div>
		<p class="big num">{s?.npm ? full(s.npm.total) : '–'}</p>
		<p class="lede">
			every download of my npm packages, since the first one.
		</p>
		{#if data.graphs.npm}<Graph g={data.graphs.npm} />{/if}
	</header>

	<section class="b by">
		<div class="h"><span>by project</span></div>
		<ol>
			<li class="later">
				<span class="name"><Soon /></span>
				<span class="spark"></span>
				<span class="n2 num">–</span>
				<span class="exact mono">not out yet</span>
			</li>
			{#each data.rows as r (r.title)}
				<li>
					<a href={r.url} class="name">{r.title}</a>
					<span class="spark">{#if r.graph}<Graph g={r.graph} inline />{/if}</span>
					<span class="n2 num">{short(r.downloads ?? 0)}</span>
					<span class="exact mono num">{full(r.downloads ?? 0)}</span>
				</li>
			{/each}
		</ol>
	</section>

	<section class="b cell">
		<div class="h"><span>github stars</span></div>
		<p class="mid num">{s?.github ? full(s.github.stars) : '–'}</p>
		<p class="unit mono">across {s?.github?.repos ?? '–'} repos</p>
		{#if data.graphs.stars}<Graph g={data.graphs.stars} />{/if}
	</section>
	<section class="b cell">
		<div class="h"><span>lines written</span></div>
		<p class="mid num">{s?.code ? `+${short(s.code.additions)}` : '–'}</p>
		<p class="unit mono">
			{#if s?.code}−{short(s.code.deletions)} deleted, net {short(s.code.additions - s.code.deletions)}{/if}
		</p>
		{#if data.graphs.lines}<Graph g={data.graphs.lines} />{/if}
	</section>
	<section class="b cell">
		<div class="h"><span>commits</span></div>
		<p class="mid num perch">{s?.code ? full(s.code.commits) : '–'}<i class="clay dice" aria-hidden="true"></i></p>
		<p class="unit mono">to my own repos</p>
		{#if data.graphs.commits}<Graph g={data.graphs.commits} />{/if}
	</section>

	<!-- the jobs -->
	<header class="b intro jobs-intro" id="career">
		<div class="h">
			<span>career</span>
			<a href="/resume.pdf">resume.pdf ↗</a>
		</div>
		<h2 class="display">career</h2>
		<p class="lede">
			product teams, developer tools, a database company. on the svelte team since 2023.
		</p>
	</header>
	<aside class="b note" aria-label="now">
		<div class="h"><span>now</span></div>
		<p class="now">
			<b>{CAREER[0].org}</b>, {CAREER[0].role}.<br />still on the <b>svelte team</b>.
		</p>
		<a class="pdf" href="/resume.pdf">full resume, pdf ↗</a>
		<i class="clay papers" aria-hidden="true"></i>
	</aside>

	<section class="b jobs">
		<div class="row axis" aria-hidden="true">
			<span class="h"><span>jobs</span></span>
			<div class="track">
				{#each years as y (y)}<span style="left: {at(`${y}-01`)}%">{y}</span>{/each}
			</div>
		</div>
		<ol>
			{#each CAREER as j (j.org)}
				<li class="row">
					<div class="who">
						<span class="org">{#if j.href}<a href={j.href}>{j.org}</a>{:else}{j.org}{/if}</span>
						<span class="role">{j.role}{#if j.note}<span class="dim">&nbsp;·&nbsp;{j.note}</span>{/if}</span>
					</div>
					<div class="when mono"><span>{span(j)}</span><span class="dim">{months(j)}</span></div>
					<div class="track" aria-hidden="true">
						{#each years as y (y)}<i style="left: {at(`${y}-01`)}%"></i>{/each}
						<b class:open={!j.to} style="left: {at(j.from)}%; width: {at(j.to) - at(j.from)}%"></b>
					</div>
				</li>
			{/each}
		</ol>
	</section>
</Shell>

<style>
	.intro {
		grid-column: 1 / 3;
		padding-bottom: 36px;
	}
	.intro h1 {
		margin-top: 96px;
	}
	.intro .lede {
		margin-top: 22px;
		max-width: 40ch;
	}
	/* the page's three parts, each with its size, as the way down to it */
	.toc {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 14px;
		position: relative;
		z-index: 1;
	}
	.toc a {
		display: flex;
		align-items: baseline;
		gap: 12px;
	}
	.toc b {
		min-width: 2.6em;
		font-size: 40px;
		line-height: 0.9;
		font-weight: 600;
		letter-spacing: -0.045em;
		font-variation-settings: 'wdth' 80;
	}
	.toc span {
		font-family: var(--mono);
		font-size: 11px;
		color: var(--ink-3);
	}
	.toc a:hover span {
		color: var(--ink);
	}

	.computer {
		right: 30px;
		bottom: 0;
		width: 108px;
		height: 81px;
	}

	/* the year is never the part that is cut */
	.proj .h > :global(span:first-child) {
		flex: none;
	}
	.proj .h > :global(:last-child) {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.proj {
		min-height: 400px;
		overflow-x: clip;
	}
	/* the unannounced one: drawn in pencil, not ink */
	.soon {
		background:
			repeating-linear-gradient(-45deg, transparent 0 9px, var(--hair) 9px 10px),
			var(--paper);
	}
	.soon h2,
	.soon .tag {
		color: var(--ink-3);
	}
	/* the name, blacked out like a redacted file */
	.redact {
		font-size: min(1em, 11vw);
		white-space: nowrap;
		color: var(--ink-3);
		letter-spacing: -0.02em;
	}
	.proj h2 {
		margin-top: 56px;
		font-size: 40px;
		line-height: 0.95;
		font-weight: 600;
		letter-spacing: -0.04em;
		font-variation-settings: 'wdth' 80;
	}
	.proj h2 a:hover {
		text-decoration: underline;
		text-underline-offset: 5px;
		text-decoration-thickness: 1.5px;
	}
	.tag {
		margin-top: 10px;
		font-size: 17px;
		letter-spacing: -0.015em;
		color: var(--ink-2);
	}
	.desc {
		margin-top: 18px;
		font-size: 14px;
		line-height: 1.5;
		color: var(--ink-3);
		max-width: 46ch;
	}
	.desc :global(a) {
		text-decoration: underline;
		text-underline-offset: 3px;
		text-decoration-thickness: 1px;
	}
	.desc :global(code) {
		font-family: var(--mono);
		font-size: 0.85em;
	}
	.desc :global(p + p) {
		margin-top: 0.6em;
	}
	.foot {
		margin-top: auto;
		padding-top: 28px;
	}
	.nums {
		display: flex;
		gap: 36px;
		margin-bottom: 18px;
	}
	.nums dt {
		font-size: 30px;
		font-weight: 600;
		letter-spacing: -0.035em;
		line-height: 1;
		font-variation-settings: 'wdth' 85;
	}
	.nums dd {
		margin-top: 5px;
		font-family: var(--mono);
		font-size: 10.5px;
		color: var(--ink-3);
	}
	.stack {
		padding-top: 14px;
		border-top: 1px solid var(--hair);
		font-size: 10.5px;
		color: var(--ink-3);
	}
	.links {
		margin-top: 8px;
		display: flex;
		gap: 18px;
		font-size: 11px;
		color: var(--ink-2);
	}
	.links a:hover,
	.h a:hover {
		color: var(--ink);
	}

	/* three narrow columns: the blacked-out name is drawn small enough to fit its block */
	@media (min-width: 761px) and (max-width: 1100px) {
		.redact {
			font-size: 2.1vw;
		}
	}
	@media (max-width: 760px), (max-width: 1000px) and (max-height: 500px) {
		.intro,
		.index,
		.proj {
			grid-column: 1 / -1;
		}
		.intro h1 {
			margin-top: 56px;
		}
		.index {
			min-height: 220px;
		}
		.computer {
			right: 20px;
			width: 88px;
			height: 66px;
		}
		.proj {
			min-height: 0;
		}
		.proj h2 {
			margin-top: 36px;
		}
	}

	/* ---------- the numbers ---------- */
	/* the number and its words sit over the graph */
	.hero > :not(:global(.graph)),
	.cell > :not(:global(.graph)) {
		position: relative;
		z-index: 1;
	}
	.hero,
	.cell {
		overflow: clip;
	}
	.hero {
		grid-column: 1 / -1;
		padding-bottom: 36px;
	}
	.big {
		margin-top: 110px;
		font-size: clamp(64px, 8.4vw, 132px);
		line-height: 0.84;
		font-weight: 600;
		letter-spacing: -0.05em;
		font-variation-settings: 'wdth' 76;
		white-space: nowrap;
	}
	.hero .lede {
		margin-top: 26px;
		max-width: 46ch;
	}
	.by {
		grid-column: 1 / -1;
		padding-bottom: 30px;
	}
	.by ol {
		margin-top: 26px;
	}
	.by li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) 110px 150px;
		gap: 28px;
		align-items: center;
		padding: 13px 0;
		border-top: 1px solid var(--hair);
	}
	.by li:first-child {
		border-top-color: var(--ink);
	}
	.later .name,
	.later .n2 {
		color: var(--ink-3);
		font-style: italic;
	}
	.name {
		font-size: 24px;
		font-weight: 600;
		letter-spacing: -0.035em;
		font-variation-settings: 'wdth' 85;
	}
	.name:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}
	/* each project's downloads over its own lifetime, first download to now */
	.spark {
		height: 40px;
		align-self: stretch;
		display: block;
	}
	.n2 {
		font-size: 24px;
		font-weight: 600;
		letter-spacing: -0.03em;
		text-align: right;
	}
	.exact {
		font-size: 11px;
		color: var(--ink-3);
		text-align: right;
	}

	.cell {
		min-height: 260px;
	}
	/* a pair of dice left on top of the commit count */
	.perch {
		align-self: flex-start;
	}
	.dice {
		right: -14px;
		bottom: calc(100% - 10px);
		width: 70px;
		height: 37px;
	}
	.mid {
		margin-top: auto;
		font-size: 64px;
		line-height: 0.9;
		font-weight: 600;
		letter-spacing: -0.045em;
		font-variation-settings: 'wdth' 80;
	}
	.unit {
		margin-top: 12px;
		font-size: 11px;
		color: var(--ink-3);
	}

	@media (max-width: 760px), (max-width: 1000px) and (max-height: 500px) {
		.hero,
		.cell {
			grid-column: 1 / -1;
		}
		.big {
			margin-top: 64px;
			font-size: 56px;
		}
		/* the curve sits under the words, not through them */
		.hero {
			padding-bottom: 104px;
		}
		.hero :global(.graph) {
			width: 100%;
			height: 92px;
		}
		.later .spark {
			display: none;
		}
		.by li {
			grid-template-columns: minmax(0, 1fr) auto;
			gap: 8px 16px;
		}
		.spark {
			grid-column: 1 / -1;
			grid-row: 2;
		}
		.exact {
			display: none;
		}
		.cell {
			min-height: 200px;
		}
	}

	/* ---------- the jobs ---------- */
	/* a new part starts the way the page itself does */
	.jobs-intro h2 {
		margin-top: 96px;
	}
	.note {
		overflow: hidden;
	}
	.now {
		margin-top: auto;
		font-size: 22px;
		line-height: 1.25;
		letter-spacing: -0.02em;
		color: var(--ink-2);
	}
	.now b {
		font-weight: 500;
		color: var(--ink);
	}
	.pdf {
		margin-top: 18px;
		font-family: var(--mono);
		font-size: 11px;
		color: var(--ink-3);
		align-self: flex-start;
		/* over the paper clay, so it takes the tap */
		position: relative;
		z-index: 6;
	}
	.pdf:hover {
		color: var(--ink);
	}
	.papers {
		right: 30px;
		bottom: 0;
	}

	.jobs {
		grid-column: 1 / -1;
		padding-top: 26px;
	}
	.row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 150px minmax(0, 1.15fr);
		gap: 28px;
		align-items: center;
	}
	.axis {
		padding-bottom: 14px;
		border-bottom: 1px solid var(--ink);
	}
	.axis .h {
		grid-column: 1 / 3;
	}
	.axis .track span {
		position: absolute;
		top: 0;
		font-family: var(--mono);
		font-size: 10.5px;
		color: var(--ink-3);
		transform: translateX(-50%);
	}
	.axis .track span:first-child {
		transform: none;
	}
	.axis .track {
		height: 14px;
	}
	ol .row {
		padding: 18px 0;
		border-bottom: 1px solid var(--hair);
	}
	ol .row:last-child {
		border-bottom: 0;
		padding-bottom: 4px;
	}
	.who {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 4px;
		align-items: baseline;
	}
	.org {
		font-size: 26px;
		font-weight: 600;
		letter-spacing: -0.035em;
		line-height: 1;
		font-variation-settings: 'wdth' 85;
	}
	.org a:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}
	.role {
		font-size: 14px;
		color: var(--ink-2);
	}
	.when {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 11px;
	}
	.track {
		position: relative;
		height: 18px;
	}
	.track i {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1px;
		background: var(--hair);
	}
	.track b {
		position: absolute;
		top: 6px;
		height: 6px;
		background: var(--ink);
	}
	/* still going: the bar runs off into a fade */
	.track b.open {
		background: linear-gradient(to right, var(--ink) 70%, transparent);
	}

	@media (max-width: 760px), (max-width: 1000px) and (max-height: 500px) {
		.note {
			grid-column: 1 / -1;
		}
		.note {
			min-height: 220px;
		}
		.jobs-intro h2 {
			margin-top: 56px;
		}
		.row {
			grid-template-columns: 1fr auto;
			gap: 12px 16px;
		}
		.row .track {
			grid-column: 1 / -1;
		}
		.axis .h {
			grid-column: 1 / -1;
		}
		.org {
			font-size: 22px;
		}
	}
</style>
