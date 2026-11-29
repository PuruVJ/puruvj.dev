<script lang="ts">
	import Clock from '$lib/components/Clock.svelte' with { wake: 'idle' };
	import Mountain from '$lib/home/Mountain.svelte' with { wake: 'visible' };
	import LineMap from '$lib/home/LineMap.svelte' with { wake: 'load' };
	import ThemeSwitch from '$lib/components/ThemeSwitch.svelte' with { wake: 'load' };
	import Shelf from '$lib/toys/Shelf.svelte' with { wake: 'idle' };
	import { CAREER, span } from '$lib/career.ts';
	import Meta from '$lib/components/Meta.svelte';
	import Soon from '$lib/components/Soon.svelte';
	import { DESK, PHONE, rise, clip, line } from '$lib/home/ridge.ts';
	import { DM, ELSEWHERE, ym, low } from '$lib/site.ts';
	import { short } from '$lib/numbers.ts';
	import { Img } from '@ogygia/image';

	let { data } = $props();
	const jobs = CAREER.slice(0, 3);
	// at most 0.74 of the 96px headline: files at 72 and 144px, not the 400px original
	const me = import.meta.og.image('../lib/home/puru-film.jpg');
</script>

<svelte:head>
	<title>puru vijayvargia</title>
	<meta name="description" content="engineer. svelte guy. i make small, reliable, blazing fast open source tools for the web." />
	<Meta title="puru vijayvargia" description="engineer. svelte guy. i make small, reliable, blazing fast open source tools for the web." image="/og/home.png" />
	<link rel="alternate" type="text/markdown" href="/index.md" />
</svelte:head>

<main
	class="sheet home"
	style="--rise: {rise(DESK)}px; --rise-p: {rise(PHONE)}px; --clip: {clip(DESK)}; --clip-p: {clip(PHONE)}"
>
	<!-- the header sits on the name block but is not in it: the block is cut along its ridge, and
	     anything pinned inside it would be cut off with it -->
	<header class="h hd"><span>puruvj.dev</span><span class="hl"><Clock /><ThemeSwitch /></span></header>
	<section class="b b-id">
		<div class="h room" aria-hidden="true">&nbsp;</div>
		<Mountain />
		<i class="dip" aria-hidden="true"></i>
		<!-- the ridge: the line this block is cut along, drawn on its bottom edge -->
		<svg class="ridge desk" viewBox="0 0 100 {rise(DESK) + 1}" preserveAspectRatio="none" aria-hidden="true">
			<polyline points={line(DESK)} />
		</svg>
		<svg class="ridge phone" viewBox="0 0 100 {rise(PHONE) + 1}" preserveAspectRatio="none" aria-hidden="true">
			<polyline points={line(PHONE)} />
		</svg>
		<h1 class="display">
			puru<Img of={me} class="me" layout="fixed" width={72} height={72} priority alt="puru in a dark jacket and sunglasses, smiling, mountains behind" /><br />vijayvargia
		</h1>
		<p class="lede intro">engineer. svelte guy. i make small, reliable, blazing fast open source tools for the web.</p>
		<nav class="nav" aria-label="site">
			<a class="ln" href="/writing">writing</a>
			<a class="ln" href="/work">work</a>
			<a class="ln" href="/career">career</a>
			<a class="ln" href="/speaking">talks</a>
			<a class="ln" href="/stats">stats</a>
			<a class="ln" href="/life">life</a>
		</nav>
	</section>

	<section class="b b-map">
		<header class="h">
			<span>timeline</span><span>2020 – now</span>
		</header>
		<LineMap stations={data.stations} />
	</section>

	<section class="b b-work">
		<header class="h"><span>work</span><a href="/work">all →</a></header>
		<ul class="list">
			<li class="soon"><b><Soon /></b><span>a new library, in the works</span></li>
			{#each data.work as w (w.url)}
				<li><a href={w.url}><b>{w.title}</b><span>{w.tagline}</span></a></li>
			{/each}
		</ul>
		{#if data.downloads}
			<a class="total" href="/stats"><b class="num">{short(data.downloads)}</b> npm downloads, all time →</a>
		{/if}
	</section>

	<section class="b b-career">
		<header class="h">
			<span>career</span>
			<span class="hl"><a href="/resume.pdf">resume.pdf ↗</a><a href="/career">all →</a></span>
		</header>
		<ul class="list jobs">
			{#each jobs as j (j.org)}
				<li><b>{j.org}</b><span>{j.role}</span><time>{span(j)}</time></li>
			{/each}
		</ul>
	</section>

	<section class="b b-write">
		<header class="h">
			<span>latest writing</span><a href="/writing">all {data.count} →</a>
		</header>
		<ol class="posts">
			{#each data.latest as p (p.slug)}
				<li><a href="/writing/{p.slug}"><span class="t">{low(p.title)}</span><time>{ym(p.date)}</time></a></li>
			{/each}
		</ol>
	</section>

	<section class="b b-mail">
		<header class="h"><span>say hi</span></header>
		<a class="mail" href={DM}>drop me a dm on x</a>
		<div class="elsewhere">
			{#each ELSEWHERE.filter((l) => l.name !== 'dev.to') as l (l.href)}<a class="ln" href={l.href}>{l.name}</a>{/each}
		</div>
	</section>

	<div class="b b-shelf"><Shelf /></div>
	<i class="dip" aria-hidden="true"></i>
</main>

<style>
	/* one screen when the window is big enough; when it isn't (a tablet in landscape, a short
	   laptop window), the rows grow to their content and the page scrolls instead of cutting off */
	.home {
		min-height: 100vh;
		min-height: 100dvh;
		grid-template-columns: minmax(0, 0.62fr) minmax(0, 0.62fr) minmax(0, 1fr);
		grid-template-rows: minmax(min-content, 1fr) repeat(3, max-content);
		grid-template-areas: 'id id map' 'work career map' 'write mail map' 'shelf shelf shelf';
	}
	.b {
		overflow: hidden;
	}
	/* the name block reaches down past its row by the ridge's height, is cut along the ridge, and
	   sits over the blocks below, whose tops move down by the same amount */
	.b-id {
		grid-area: id;
		z-index: 3;
		margin-bottom: calc(-1 * var(--rise));
		padding-bottom: calc(var(--pad) + var(--rise));
		clip-path: var(--clip);
		--sky: color-mix(in srgb, var(--paper), var(--night) calc(var(--n, 0) * 100%));
		background: var(--sky);
	}
	/* while the sun is held it is the top layer: a light shade falls over the rest of the page (the
	   sheet's veil, under the name block) and over the rest of the name block (the block's own veil,
	   under the raised sun). the block steps up over the sheet's veil while this lasts. */
	.home::after,
	.b-id::after {
		content: '';
		position: fixed;
		inset: 0;
		z-index: 5;
		background: var(--scrim);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.25s ease;
	}
	.b-id::after {
		position: absolute;
		z-index: 4;
	}
	.home:has(:global(.sun-held))::after,
	.b-id:global(.sun-held)::after {
		opacity: 1;
	}
	/* on a phone, the sheet the page changes its hour behind (see Mountain.svelte) */
	.dip {
		position: fixed;
		inset: 0;
		z-index: 5;
		opacity: 0;
		pointer-events: none;
	}
	.b-id > .dip {
		position: absolute;
		z-index: 4;
	}
	.b-id {
		transition: z-index 0s 0.25s;
	}
	.b-id:global(.dipping),
	.b-id:global(.sun-held) {
		z-index: 6;
		transition: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.home::after,
		.b-id::after,
		.b-id {
			transition: none;
		}
	}
	:global(:root) {
		--night: #e2e0d9;
		--scrim: rgb(0 0 0 / 0.08);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-pref-theme='light'], [data-pref-theme='sunrise'])) {
			--night: #060606;
			--scrim: rgb(0 0 0 / 0.22);
		}
	}
	:global(:root[data-pref-theme='dark']) {
		--night: #060606;
		--scrim: rgb(0 0 0 / 0.22);
	}
	:global(:root[data-pref-theme='sunrise']) {
		--night: #d3d9e2;
	}
	:global(:root[data-pref-theme='sunset']) {
		--night: #140a0c;
	}
	.b-id > :not(:global(.mtn), :global(.hand), .clay, .ridge, .dip) {
		position: relative;
		z-index: 1;
	}
	/* the header stays over the sun's handle, so the clock and the theme switch always take the click */
	.hd {
		/* pinned: its area is the whole height of the page. it is clear over the mountain, and takes
		   paper and a rule as the page goes under it */
		grid-area: 1 / 1 / -1 / 3;
		align-self: start;
		position: sticky;
		top: 0;
		z-index: 7;
		padding: var(--pad);
		background: var(--paper);
		box-shadow: 0 1px 0 var(--rule);
		pointer-events: none;
	}
	@supports (animation-timeline: scroll()) {
		.hd {
			animation: hd-paper linear both;
			animation-timeline: scroll();
			animation-range: 0 48px;
		}
	}
	.hd > :global(*) {
		pointer-events: auto;
	}
	.b-map {
		grid-area: map;
	}
	.b-work {
		grid-area: work;
	}
	.b-career {
		grid-area: career;
	}
	.b-work,
	.b-career {
		padding-top: calc(var(--pad) + var(--rise));
	}
	.ridge {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 100%;
		height: calc(var(--rise) + 1px);
		z-index: 2;
		fill: none;
		stroke: var(--rule);
		overflow: visible;
		pointer-events: none;
	}
	.ridge polyline {
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
		stroke-linejoin: miter;
	}
	.ridge.phone {
		display: none;
	}
	.b-write {
		grid-area: write;
	}
	.b-mail {
		grid-area: mail;
	}
	.b-shelf {
		grid-area: shelf;
		padding: 0;
	}

	/* the photo, developed like the prints on /life: black and white, me in quiet colour, grain */
	/* set into the headline like a word: a cap-height square after "puru" */
	.b-id :global(.me) {
		display: inline-block;
		width: 0.74em;
		height: 0.74em;
		margin-left: 0.14em;
		vertical-align: -0.02em;
		object-fit: cover;
		outline: 1px solid var(--rule);
		outline-offset: -1px;
	}
	.b-id h1 {
		margin-top: auto;
	}
	.intro {
		margin-top: 20px;
		max-width: 44ch;
	}
	.nav {
		display: flex;
		gap: 26px;
		margin-top: 26px;
		font-size: 15px;
		font-weight: 500;
	}
	/* where the window is narrow the mountain runs in behind the words: a soft halo of paper around
	   each letter keeps them clear of the brush marks, and is invisible on bare paper */
	/* it lies under all of the words: safari paints a line's halo over the line above it, so the
	   tagline's is drawn by a copy of its text behind it, and both sit below the name */
	.b-id > .intro,
	.b-id > .nav {
		z-index: 0;
	}
	.intro {
		isolation: isolate;
	}
	.intro::before {
		content: 'engineer. svelte guy. i make small, reliable, blazing fast open source tools for the web.';
		content: 'engineer. svelte guy. i make small, reliable, blazing fast open source tools for the web.' / '';
		position: absolute;
		inset: 0;
		z-index: -1;
		color: transparent;
		pointer-events: none;
	}
	.intro::before,
	.nav a {
		text-shadow:
			0 0 1px var(--paper),
			0 0 3px var(--paper),
			0 0 3px var(--paper),
			0 0 8px var(--paper),
			0 0 16px var(--paper),
			0 0 24px var(--paper);
	}
	/* and a knock-out: each letter is cut out of the paint with a thin rim of paper, the way a
	   printer keeps type clear of an image behind it */
	.intro::before,
	.nav a {
		-webkit-text-stroke: 5px var(--paper);
		paint-order: stroke fill;
	}
	/* the tagline is set lighter than the name, so over paint it takes a darker grey */
	.intro {
		color: color-mix(in srgb, var(--ink) 85%, var(--paper));
	}
	.nav a {
		color: var(--ink);
	}
	.posts a:hover .t,
	.mail:hover,
	.list a:hover b {
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}
	.hl {
		display: inline-flex;
		align-items: baseline;
		gap: 18px;
	}

	.list {
		margin-top: 22px;
		display: flex;
		flex-direction: column;
		gap: 7px;
	}
	.list li,
	.list a {
		display: grid;
		grid-template-columns: 104px 1fr auto;
		gap: 12px;
		align-items: baseline;
		white-space: nowrap;
	}
	.list li:has(> a) {
		display: block;
	}
	.list .soon b,
	.list .soon span {
		color: var(--ink-3);
	}
	.list .soon b {
		font-style: italic;
	}
	.list b {
		font-weight: 500;
		font-size: 14px;
		letter-spacing: -0.01em;
	}
	.list span {
		color: var(--ink-3);
		font-size: 13px;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.list time {
		font-family: var(--mono);
		font-size: 10.5px;
		color: var(--ink-3);
	}
	.jobs li {
		grid-template-columns: 124px 1fr auto;
		column-gap: 10px;
	}
	.total {
		margin-top: auto;
		padding-top: 18px;
		font-family: var(--mono);
		font-size: 11px;
		color: var(--ink-3);
	}
	.total b {
		font-weight: 500;
		color: var(--ink);
	}
	.total:hover {
		color: var(--ink);
	}

	/* the same size and rhythm as the work and career lists beside it */
	.posts {
		margin-top: 22px;
		display: flex;
		flex-direction: column;
		gap: 7px;
	}
	.posts a {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 24px;
		align-items: baseline;
	}
	.posts .t {
		font-size: 14px;
		font-weight: 500;
		letter-spacing: -0.01em;
		line-height: 1.3;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.posts a {
		min-width: 0;
	}
	.posts time {
		font-family: var(--mono);
		font-size: 11px;
		color: var(--ink-3);
	}

	.mail {
		margin-top: 22px;
		font-size: 19px;
		font-weight: 500;
		letter-spacing: -0.02em;
		align-self: flex-start;
	}
	.elsewhere {
		margin-top: 14px;
		display: flex;
		gap: 20px;
		font-family: var(--mono);
		font-size: 11px;
		color: var(--ink-3);
	}


	@media (min-width: 1101px) and (max-height: 860px) {
		.b {
			--pad: 24px;
		}
		.intro {
			font-size: 16px;
			margin-top: 14px;
		}
		.nav {
			margin-top: 18px;
		}
		.posts {
			margin-top: 16px;
			gap: 4px;
		}
		.posts .t {
			font-size: 13px;
		}
		.mail {
			margin-top: 16px;
			font-size: 17px;
		}
		.list {
			margin-top: 16px;
			gap: 4px;
		}
		.list b {
			font-size: 13px;
		}
		.list span {
			font-size: 12px;
		}
	}
	@media (max-width: 1100px) {
		.home {
			height: auto;
			grid-template-columns: 1fr;
			grid-template-rows: none;
			grid-template-areas: 'id' 'map' 'work' 'career' 'write' 'mail' 'shelf';
		}
		.hd {
			grid-column: 1 / -1;
			padding-block: 18px;
			pointer-events: auto;
		}
		.b-id {
			min-height: 540px;
			margin-bottom: calc(-1 * var(--rise-p));
			padding-bottom: calc(var(--pad) + var(--rise-p));
			clip-path: var(--clip-p);
		}
		.b-work,
		.b-career {
			padding-top: var(--pad);
		}
		.b-map {
			padding-top: calc(var(--pad) + var(--rise-p));
		}
		.ridge.desk {
			display: none;
		}
		.ridge.phone {
			display: block;
			height: calc(var(--rise-p) + 1px);
		}
		.b-id h1 {
			font-size: 72px;
		}
		.nav {
			gap: 18px;
			flex-wrap: wrap;
		}
		/* the mountain is above the words here, so they need no halo */
		.intro::before {
			content: none;
		}
		.nav a {
			text-shadow: none;
			-webkit-text-stroke: 0;
		}
		/* and no shade while the sun or the chip is held: a phone's own bars cannot take it, so it
		   reads as a grey box flashing over the page */
		.home::after,
		.b-id::after {
			content: none;
		}
		.b-map {
			height: 780px;
		}
		.posts {
			gap: 10px;
		}
		.posts .t {
			font-size: 17px;
			white-space: normal;
			text-wrap: pretty;
		}
		.mail {
			font-size: 20px;
			padding-bottom: 40px;
		}
	}
	/* a tablet, or a phone on its side: the phone's order, with the short lists two by two */
	@media (min-width: 761px) and (max-width: 1100px) {
		.home {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			grid-template-areas: 'id id' 'map map' 'work career' 'write mail' 'shelf shelf';
		}
		.b-id {
			min-height: 660px;
		}
		.b-id h1 {
			font-size: 96px;
		}
		.b-map {
			height: 720px;
		}
	}
	/* a narrow phone has no room for the role between the company and the years; the career page
	   has it */
	@media (max-width: 360px) {
		.b-map {
			height: 1060px;
		}
		.hd :global(.clock) {
			display: none;
		}
		.nav {
			gap: 14px;
		}
		.list span {
			white-space: normal;
			line-height: 1.25;
		}
	}
	@media (max-width: 480px) {
		.jobs li {
			grid-template-columns: 1fr auto;
		}
		.jobs span {
			display: none;
		}
	}
	/* three columns in a small window, or two on a tablet: the whole role, set a little tighter */
	@media (min-width: 761px) and (max-width: 1360px) {
		.jobs li {
			grid-template-columns: max-content minmax(0, 1fr) auto;
		}
		.jobs span,
		.jobs b {
			font-size: 12.5px;
			letter-spacing: -0.02em;
		}
	}
	@keyframes hd-paper {
		from {
			background: transparent;
			box-shadow: 0 1px 0 transparent;
		}
	}
</style>
