<script lang="ts">
	import Shell from '#lib/components/Shell.svelte';
	import { low, md } from '#lib/site.ts';

	let { data } = $props();
</script>

{#snippet rows(list: typeof data.archived, on: (date: string) => string)}
	{#each list as p (p.slug)}
		<li>
			<a href="/writing/{p.slug}">
				<time class="mono" datetime={p.date}>{on(p.date)}</time>
				<span class="t">{low(p.title)}</span>
				<span class="m mono">{p.minutes} min</span>
			</a>
		</li>
	{/each}
{/snippet}

<Shell
	here="/writing"
	title="writing · puru vijayvargia"
	description="everything i've written about the web, svelte, typescript and life, since 2020."
	md="/writing.md"
>
	<header class="b intro">
		<div class="h"><span>writing</span><a href="/rss.xml">rss ↗</a></div>
		<h1 class="display">writing</h1>
		<p class="lede">
			posts about the web, svelte, typescript, my libraries, and sometimes life.
		</p>
		<dl class="facts mono">
			<div><dt>posts</dt><dd class="num">{data.count}</dd></div>
			<div><dt>since</dt><dd>{data.first.slice(0, 4)}</dd></div>
			<div><dt>reading, all of it</dt><dd class="num">{Math.round(data.minutes / 60)} hours</dd></div>
		</dl>
	</header>

	{#each data.years as [year, list], i (year)}
		<section class="b year">
			<div class="y">
				<div class="h"><span>{list.length} {list.length === 1 ? 'post' : 'posts'}</span></div>
				<h2>{year}{#if i === 0}<i class="clay duck" aria-hidden="true"></i>{/if}</h2>
			</div>
			<ol>
				{@render rows(list, md)}
			</ol>
		</section>
	{/each}

	<!-- a post goes here with `archived: true` in its frontmatter -->
	<details class="b archive">
		<summary>
			<span class="h">{data.archived.length} {data.archived.length === 1 ? 'post' : 'posts'}</span>
			<h2>archived<i class="sign" aria-hidden="true"></i></h2>
		</summary>
		<div class="year">
			{#if data.archived.length}
				<ol>{@render rows(data.archived, (d) => d.slice(0, 4))}</ol>
			{:else}
				<p class="mono none">nothing here yet.</p>
			{/if}
		</div>
	</details>
</Shell>

<style>
	.intro {
		grid-column: 1 / -1;
		padding-bottom: 36px;
	}
	.intro h1 {
		margin-top: 96px;
	}
	.intro .lede {
		margin-top: 22px;
		max-width: 40ch;
	}
	.facts {
		margin-top: 40px;
		display: flex;
		gap: 48px;
		font-size: 11px;
	}
	.facts dt {
		color: var(--ink-3);
	}
	.facts dd {
		margin-top: 4px;
	}

	.year {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		/* lines the list up with the header's second column */
		column-gap: calc(var(--pad) + 0.5px);
		padding-block: 26px 30px;
	}
	.year h2 {
		margin-top: 14px;
		font-size: 56px;
		line-height: 0.9;
		font-weight: 600;
		letter-spacing: -0.04em;
		font-variation-settings: 'wdth' 80;
		color: var(--ink);
	}
	/* someone left the duck sitting by the newest year, on its baseline */
	.year h2:has(.duck) {
		position: relative;
		display: inline-block;
	}
	.duck {
		left: calc(100% + 4px);
		bottom: -7px;
		width: 74px;
		height: 52px;
	}
	.year .y {
		position: sticky;
		top: calc(var(--top-h) + 24px);
		align-self: start;
	}
	.year ol {
		display: flex;
		flex-direction: column;
	}
	.year li + li {
		border-top: 1px solid var(--hair);
	}
	.year a {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr) auto;
		gap: 18px;
		align-items: baseline;
		padding: 10px 0;
	}
	.year li:first-child a {
		padding-top: 0;
	}
	.year time,
	.year .m {
		font-size: 11px;
		color: var(--ink-3);
	}
	.year .t {
		font-size: 18px;
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.2;
		text-wrap: balance;
	}
	.year a:hover .t {
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}

	.archive {
		grid-column: 1 / -1;
		padding-block: 0;
	}
	.archive summary {
		display: block;
		padding-block: 26px 30px;
		cursor: pointer;
		list-style: none;
	}
	.archive summary:focus-visible {
		outline: none;
	}
	.archive summary:focus-visible h2 {
		width: fit-content;
		outline: 2px solid var(--ink);
		outline-offset: 6px;
	}
	.archive summary::-webkit-details-marker {
		display: none;
	}
	.archive h2 {
		display: flex;
		align-items: center;
		gap: 0.3em;
		margin-top: 14px;
		font-size: 56px;
		line-height: 0.9;
		font-weight: 600;
		letter-spacing: -0.04em;
		font-variation-settings: 'wdth' 80;
		color: var(--ink-3);
	}
	.archive[open] h2,
	.archive summary:hover h2 {
		color: var(--ink);
	}
	/* a plus, and a minus when it is open */
	.sign {
		width: 0.36em;
		height: 0.36em;
		margin-top: 0.1em;
		background:
			linear-gradient(currentColor, currentColor) center / 100% 2px no-repeat,
			linear-gradient(currentColor, currentColor) center / 2px 100% no-repeat;
	}
	.archive[open] .sign {
		background-size: 100% 2px, 0 0;
	}
	.archive .year {
		padding-block: 0 30px;
	}
	.archive .year > * {
		grid-column: 2;
	}
	.none {
		font-size: 11px;
		color: var(--ink-3);
	}

	@media (max-width: 760px), (max-width: 1000px) and (max-height: 500px) {
		.intro h1 {
			margin-top: 56px;
		}
		.facts {
			gap: 28px;
		}
		.year {
			grid-template-columns: 1fr;
		}
		.year .y {
			position: static;
			margin-bottom: 18px;
		}
		.archive .year > * {
			grid-column: 1;
		}
		.archive h2,
		.year h2 {
			font-size: 44px;
		}
		.duck {
			width: 60px;
			height: 42px;
			bottom: -6px;
		}
		.year a {
			grid-template-columns: 44px minmax(0, 1fr);
		}
		.year .m {
			display: none;
		}
		.year .t {
			font-size: 17px;
		}
	}
</style>
