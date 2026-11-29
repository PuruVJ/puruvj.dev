<script lang="ts">
	import { Region } from 'ogygia';
	import Shell from '#lib/components/Shell.svelte';
	import '#lib/styles/prose.css';
	import '#lib/stories/story.css';
	import { low } from '#lib/site.ts';
	import '#lib/story/cut.css';

	let { data } = $props();
	const dotted = (d: string) => d.replaceAll('-', '.');
	const part = $derived((data.series?.posts.findIndex((p) => p.slug === data.slug) ?? 0) + 1);
	// a contents list only earns its column with three or more sections
	const toc = $derived(data.headings.length > 2);
</script>

<svelte:head>
	<meta property="og:type" content="article" />
	<meta property="og:url" content="https://puruvj.dev/writing/{data.slug}" />
	<meta property="og:image" content="https://puruvj.dev/og/writing/{data.slug}.png" />
	<meta property="article:published_time" content={data.date} />
	<link rel="canonical" href="https://puruvj.dev/writing/{data.slug}" />
</svelte:head>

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
	<aside class="b meta">
		<div class="h"><span>this post</span></div>
		<dl class="facts mono">
			<div><dt>published</dt><dd><time datetime={data.date}>{dotted(data.date)}</time></dd></div>
			<div><dt>reading</dt><dd>{data.minutes} min</dd></div>
			{#if data.series}<div><dt>series</dt><dd><a class="ln" href="#series">{data.series.name}, {part} of {data.series.posts.length}</a></dd></div>{/if}
			<div><dt>also as</dt><dd>{#if data.story}<a class="ln" href="/writing/{data.slug}/full">the full post</a>,&nbsp;{:else if data.has_story}<a class="ln" href="/writing/{data.slug}">the short version</a>,&nbsp;{/if}<a class="ln" href="/writing/{data.slug}.md">markdown ↗</a></dd></div>
		</dl>
		<!-- the papers sit in the margin of a short post; a long one has its contents there, so the mic waits here -->
		{#if data.props.length}{#each data.props as p, i (p)}<i class="clay prop" class:second={i > 0} style="--day: url(/clay/props/{p}.webp); --night: url(/clay/props/{p}-dark.webp)" aria-hidden="true"></i>{/each}{:else if toc}<i class="clay mic" aria-hidden="true"></i>{/if}
	</aside>

	{#if !data.story}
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
			{:else if !data.story}
				<div class="h"><span>contents</span></div>
				<p class="none">one short piece, no sections. about {data.minutes} min.</p>
			{/if}
		</div>
	</nav>

	{/if}
	<!-- column 2 (and 3 when column 2 is too narrow to read in) -->
	<article class="b body" class:wide={data.story}>
		<div class="prose" class:story={data.story}>
			{#if data.glance.length}
				<div class="glance">
					{#each data.glance as g (g[1])}<div class:hot={g[2] === true}><b>{g[0]}</b><span>{g[1]}</span></div>{/each}
				</div>
			{/if}
			<Region of={data.body} />
		</div>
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
	</article>

	{#if !data.story}
	<!-- column 3: the margin -->
	<aside class="b rail">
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
		{#if !toc && !data.story}<i class="clay papers" aria-hidden="true"></i>{/if}
	</aside>

	{/if}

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
	/* what this post is about, lying there */
	.prop {
		right: 14px;
		bottom: 6px;
		width: 168px;
		height: 138px;
	}
	.prop.second {
		right: 158px;
		bottom: 0;
	}
	.meta:has(.prop) {
		padding-bottom: 150px;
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

	.body.wide {
		grid-column: 1 / -1;
		padding: 0;
	}
	.body.wide .prose {
		--measure: none;
	}
	.body.wide .series {
		margin: 0;
		padding: 34px var(--pad) 40px;
		max-width: none;
		border-top: 1px solid var(--rule);
	}
	:global(.cut) ~ .pn,
	.body.wide ~ .pn {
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
		.body:not(.wide) {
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
