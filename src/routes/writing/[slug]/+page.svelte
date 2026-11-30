<script lang="ts">
	import { Region } from 'ogygia';
	import Shell from '#lib/components/Shell.svelte';
	import '#lib/styles/prose.css';
	import { low } from '#lib/site.ts';
	import '#lib/story/cut.css';

	let { data } = $props();
	const dotted = (d: string) => d.replaceAll('-', '.');
	const part = $derived((data.series?.posts.findIndex((p) => p.slug === data.slug) ?? 0) + 1);
	// a contents list only earns its column with three or more sections
	const toc = $derived(data.headings.length > 2);
</script>

<svelte:head>
	<meta property="article:published_time" content={data.date} />
	<link rel="canonical" href="https://puruvj.dev/writing/{data.slug}" />
</svelte:head>

{#snippet series()}
	{#if data.series}
		<nav class="series" id="series" aria-labelledby="series-h">
			<p class="mono" id="series-h">{data.series.name}, part {part} of {data.series.posts.length}</p>
			<ol>
				{#each data.series.posts as p (p.slug)}
					<li>
						{#if p.slug === data.slug}<b aria-current="page">{low(p.title)}</b>{:else}<a href="/writing/{p.slug}">{low(p.title)}</a>{/if}
					</li>
				{/each}
			</ol>
		</nav>
	{/if}
{/snippet}

<Shell
	here="/writing"
	title="{low(data.title)} · puru vijayvargia"
	description={data.description}
	md="/writing/{data.slug}.md"
	reading
	og="/og/writing/{data.slug}.png"
>
	{#if data.design}
	<Region of={data.design} />
	<!-- the series stands under its page as a year stands on /writing: its name, and its parts in order -->
	{#if data.series}
		<nav class="b parts" id="series" aria-labelledby="parts-h">
			<div class="pt">
				<div class="h"><span>part {part} of {data.series.posts.length}</span></div>
				<h2 id="parts-h">{data.series.name}</h2>
			</div>
			<ol>
				{#each data.series.posts as p, i (p.slug)}
					<li>
						{#if p.slug === data.slug}<b aria-current="page"><span class="no">{i + 1}</span>{low(p.title)}</b>{:else}<a href="/writing/{p.slug}"><span class="no">{i + 1}</span><span class="t">{low(p.title)}</span></a>{/if}
					</li>
				{/each}
			</ol>
		</nav>
	{/if}
	{:else}
	<!-- hero: the title runs across columns 1 and 2, the facts sit in column 3 -->
	<header class="b head">
		<div class="h">
			<span>writing</span>
			<a href="/writing">← all writing</a>
		</div>
		<h1>{low(data.title.replaceAll('`', ''))}</h1>
		<p class="lede">{data.description}</p>
	</header>
	<aside class="b meta" aria-label="about this post">
		<div class="h"><span>this post</span></div>
		<dl class="facts mono">
			<div><dt>published</dt><dd><time datetime={data.date}>{dotted(data.date)}</time></dd></div>
			<div><dt>reading</dt><dd>{data.minutes} min</dd></div>
			{#if data.series}<div><dt>series</dt><dd><a class="ln" href="#series">{data.series.name}, {part} of {data.series.posts.length}</a></dd></div>{/if}
			<div><dt>also as</dt><dd>{#if data.designed}<a class="ln" href="/writing/{data.slug}">the designed page</a>,&nbsp;{/if}<a class="ln" href="/writing/{data.slug}.md">markdown ↗</a></dd></div>
		</dl>
		<!-- the papers sit in the margin of a short post; a long one has its contents there, so the mic waits here -->
		{#if toc}<i class="clay mic" aria-hidden="true"></i>{/if}
	</aside>

	<!-- column 1: contents -->
	<nav class="b toc-b" aria-label="contents">
		<div class="stick">
			{#if toc}
				<div class="h"><span>contents</span></div>
				<ol class="toc">
					{#each data.headings as h (h.id)}
						<li class:sub={h.depth === 3}><a href="#{h.id}">{h.text}</a></li>
					{/each}
				</ol>
			{:else}
				<div class="h"><span>contents</span></div>
				<p class="none">one short piece, no sections. about {data.minutes} min.</p>
			{/if}
		</div>
	</nav>

	<!-- column 2 (and 3 when column 2 is too narrow to read in) -->
	<article class="b body">
		<div class="prose">
			<Region of={data.body} />
		</div>
		{@render series()}
	</article>

	<!-- column 3: the margin -->
	<aside class="b rail" aria-label="more">
		<div class="stick">
			<div class="h"><span>← older</span></div>
			{#if data.prev}<a class="pnl" href={data.prev.href}>{low(data.prev.title)}</a>{:else}<span class="pnl dim">this is the first one.</span>{/if}
			<div class="h"><span>newer →</span></div>
			{#if data.next}<a class="pnl" href={data.next.href}>{low(data.next.title)}</a>{:else}<span class="pnl dim">nothing newer yet. <a class="u" href="/rss.xml">follow the feed</a>.</span>{/if}
			<div class="h"><span>elsewhere</span></div>
			<div class="more mono">
				<a class="ln" href="/writing">all writing</a>
				<a class="ln" href={data.edit}>edit on github ↗</a>
			</div>
		</div>
		{#if !toc}<i class="clay papers" aria-hidden="true"></i>{/if}
	</aside>


	{/if}

	<!-- older / newer as a row, for when there is no margin column -->
	<nav class="b pn prev" aria-label="older post">
		<div class="h"><span>← older</span></div>
		{#if data.prev}<a href={data.prev.href}>{low(data.prev.title)}</a>{:else}<span class="dim">this is the first one.</span>{/if}
	</nav>
	<nav class="b pn next" aria-label="newer post">
		<div class="h"><span>newer →</span></div>
		{#if data.next}<a href={data.next.href}>{low(data.next.title)}</a>{:else}<span class="dim">nothing newer yet. <a class="u" href="/rss.xml">follow the feed</a>.</span>{/if}
	</nav>
	<div class="b pn all">
		<div class="h"><span>everything</span></div>
		{#if data.design}<a href="/writing/{data.slug}/full">the full post, as text →</a>{/if}
		<a href="/writing">all writing, by year →</a>
		<a class="edit ln mono" href={data.edit}>edit on github ↗</a>
	</div>
</Shell>

<style>
	/* the post locks to the header's three columns, with the middle one doubled (Shell's
	   reading mode): 1 contents · 2 the text · 3 the margin. below 1300px the text takes 2 and 3
	   and the margin's links move to a row at the end. */
	.head {
		grid-column: 1 / 3;
		padding-bottom: 40px;
	}
	h1 {
		margin-top: 72px;
		max-width: 18ch;
		font-size: clamp(44px, 5.2vw, 80px);
		line-height: 0.92;
		font-weight: 600;
		letter-spacing: -0.04em;
		font-variation-settings: 'wdth' 80;
		text-wrap: balance;
	}
	.head .lede {
		margin-top: 26px;
		max-width: 52ch;
	}
	.meta {
		grid-column: 3;
		padding-bottom: 40px;
	}
	.mic {
		right: 30px;
		bottom: 0;
		width: 50px;
		height: 70px;
	}
	.meta:has(.mic) .facts {
		padding-right: 64px;
	}
	.facts {
		margin-top: auto;
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 10px 24px;
		font-size: 11px;
		padding-top: 40px;
	}
	.facts div {
		display: contents;
	}
	.facts dt {
		color: var(--ink-3);
	}
	.facts dd {
		color: var(--ink);
	}

	.toc-b {
		grid-column: 1;
	}
	.stick {
		position: sticky;
		top: calc(var(--top-h) + 28px);
		display: flex;
		flex-direction: column;
	}
	.toc {
		margin-top: 16px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 13.5px;
		line-height: 1.3;
		color: var(--ink-2);
	}
	.toc .sub {
		padding-left: 14px;
		font-size: 12.5px;
		color: var(--ink-3);
	}
	.toc a:hover {
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 3px;
		text-decoration-thickness: 1px;
	}
	.none {
		margin-top: 16px;
		font-size: 13.5px;
		line-height: 1.4;
		color: var(--ink-3);
		max-width: 26ch;
	}

	.body {
		grid-column: 2;
		padding-top: 44px;
		padding-bottom: 80px;
		container-type: inline-size;
	}
	/* the doubled middle column: full-size text, a comfortable line, and code blocks that stay
	   inside the column with their own padding */
	.body .prose {
		font-size: 18px;
		--measure: 40em;
	}
	.body .prose :global(pre) {
		font-size: 13px;
		padding: 18px 22px;
	}

	.parts {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		column-gap: calc(var(--pad) + 0.5px);
		padding-block: 30px 34px;
		scroll-margin-top: var(--top-h);
	}
	@media (min-width: 1300px) {
		.parts {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
		}
	}
	.parts h2 {
		margin-top: 14px;
		max-width: 6em;
		font-size: clamp(38px, 3.6vw, 56px);
		line-height: 0.9;
		font-weight: 600;
		letter-spacing: -0.04em;
		font-variation-settings: 'wdth' 80;
		text-wrap: balance;
	}
	.parts ol {
		list-style: none;
	}
	.parts li + li {
		border-top: 1px solid var(--hair);
	}
	.parts :is(a, b) {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr);
		align-items: baseline;
		padding: 12px 0;
		font-size: clamp(20px, 1.9vw, 27px);
		line-height: 1.12;
		font-weight: 500;
		letter-spacing: -0.025em;
		color: var(--ink-2);
	}
	.parts li:first-child > * {
		padding-top: 0;
	}
	.parts .no {
		font: 400 14px var(--mono);
		letter-spacing: 0;
		color: var(--ink-3);
	}
	.parts b,
	.parts b .no {
		color: var(--st-hot);
	}
	.parts a:hover {
		color: var(--ink);
	}
	.parts a:hover .t {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 5px;
	}
	@media (max-width: 760px) {
		.parts {
			grid-template-columns: 1fr;
			row-gap: 22px;
		}
		.parts :is(a, b) {
			grid-template-columns: 34px minmax(0, 1fr);
		}
	}
	.parts ~ .pn,
	:global(.cut) ~ .pn {
		display: flex;
		min-height: 150px;
	}
	.rail {
		grid-column: 3;
		/* clip, not hidden: hidden would make a scroll box and break the sticky margin */
		overflow: clip;
	}
	.rail .h:not(:first-child) {
		margin-top: 36px;
	}
	/* the other parts of a series, at the end of each of them */
	.series {
		max-width: 40em;
		margin-top: 64px;
		padding-top: 18px;
		border-top: 1px solid var(--rule);
		scroll-margin-top: calc(var(--top-h) + 20px);
	}
	.series p {
		font-size: 11px;
		color: var(--ink-3);
		margin-bottom: 10px;
	}
	.series li + li {
		border-top: 1px solid var(--hair);
	}
	.series :is(a, b) {
		display: block;
		padding: 12px 0;
		font-size: 17px;
		line-height: 1.3;
		font-weight: 500;
		letter-spacing: -0.01em;
	}
	.series b {
		font-weight: 600;
	}
	.series a {
		color: var(--ink-2);
	}
	.series a:hover {
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}

	.pnl {
		margin-top: 12px;
		font-size: 16px;
		font-weight: 500;
		letter-spacing: -0.015em;
		line-height: 1.25;
		text-wrap: balance;
	}
	span.pnl {
		font-size: 14px;
		font-weight: 400;
	}
	a.pnl:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}
	.more {
		margin-top: 12px;
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
		font-size: 11px;
		color: var(--ink-3);
	}
	.papers {
		right: 30px;
		bottom: 0;
	}

	.pn {
		display: none;
		min-height: 150px;
	}
	.pn > a:not(.edit),
	.pn > span {
		margin-top: 18px;
		font-size: 18px;
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.2;
		text-wrap: balance;
	}
	.pn > span {
		font-size: 15px;
		font-weight: 400;
	}
	.pn > a:not(.edit):hover {
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}
	.edit {
		margin-top: auto;
		padding-top: 18px;
		font-size: 11px;
		color: var(--ink-3);
		align-self: flex-start;
	}

	@media (max-width: 1299px) {
		.body {
			grid-column: 2 / -1;
		}
		.body .prose {
			font-size: 18px;
			--measure: 36em;
		}
		.body .prose :global(pre) {
			margin-right: 0;
			font-size: 13px;
			padding: 18px 22px;
		}
		.rail {
			display: none;
		}
		.pn {
			display: flex;
		}
	}
	@media (max-width: 760px), (max-width: 1000px) and (max-height: 500px) {
		.head,
		.meta,
		.body,
		.pn {
			grid-column: 1 / -1;
		}
		.head {
			padding-bottom: 28px;
		}
		.meta {
			padding-block: 20px;
		}
		.meta .h {
			display: none;
		}
		.facts {
			margin-top: 0;
			padding-top: 0;
		}
		.head .lede {
			max-width: none;
		}
		.toc-b {
			display: none;
		}
		h1 {
			margin-top: 48px;
			font-size: 42px;
		}
		.pn {
			min-height: 0;
		}
		.body {
			padding-top: 28px;
		}
		.body .prose {
			font-size: 17.5px;
		}
	}
</style>
