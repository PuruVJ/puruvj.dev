<script lang="ts">
	// a wide himalayan range in the home page's thick oil (range.ts): the same strokes and light, its
	// own peaks. its 3,500 strokes are baked to one picture per theme and size (node scripts/bake-range.ts):
	// as live svg a phone had to draw every one of them again for a change of theme.
	import { GROUND, RW, RH } from './range.ts';
	const FILES = import.meta.glob<string>('./range/*.avif', { eager: true, query: '?url', import: 'default' });
	const of = (look: string, size: string) => FILES[`./range/${look}-${size}.avif`];
	const LOOKS = ['sunrise', 'light', 'sunset', 'dark'];
</script>

<div class="oil" aria-hidden="true">
	<svg viewBox="0 0 {RW} {RH}"><path class="ground" d={GROUND} /></svg>
	{#each LOOKS as look (look)}
		<picture class={look}>
			<source media="(max-width: 600px)" srcset={of(look, 'phone')} />
			<source media="(max-width: 1100px)" srcset={of(look, 'tablet')} />
			<img src={of(look, 'wide')} alt="" width="1256" height="292" loading="lazy" decoding="async" />
		</picture>
	{/each}
</div>

<style>
	.oil {
		position: relative;
		width: 100%;
		aspect-ratio: 1200 / 300;
		pointer-events: none;
	}
	.ground {
		fill: var(--paper);
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		overflow: visible;
	}
	/* the picture's box in the drawing's units: -24 12 1256 292 (scripts/bake-range.ts). all four
	   are fetched as the range nears, so a change of theme never waits for one */
	img {
		position: absolute;
		left: -2%;
		top: 4%;
		width: 104.6667%;
		height: 97.3333%;
		max-width: none;
	}
	picture {
		visibility: hidden;
	}
	:global(:root:is([data-pref-theme='light'], [data-pref-theme='auto'], :not([data-pref-theme]))) .light,
	:global(:root[data-pref-theme='sunrise']) .sunrise,
	:global(:root[data-pref-theme='sunset']) .sunset,
	:global(:root[data-pref-theme='dark']) .dark {
		visibility: visible;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:is([data-pref-theme='auto'], :not([data-pref-theme]))) .light {
			visibility: hidden;
		}
		:global(:root:is([data-pref-theme='auto'], :not([data-pref-theme]))) .dark {
			visibility: visible;
		}
	}
	/* a look between two hours (the chip being dragged, or an hour kept between two): the two
	   pictures it lies between, by --theme-x (0 sunrise, 1 day, 2 sunset, 3 night; under 0 or over 3
	   is the night turning to sunrise). the one lower in the page is whole and the upper one fades in
	   over it, so the paper never shows through mid-way */
	.oil {
		--x: var(--theme-x, 1);
	}
	:global(:root:is(.theme-move, [data-pref-hour])) picture {
		visibility: visible;
	}
	:global(:root:is(.theme-move, [data-pref-hour])) .sunrise {
		opacity: calc(clamp(0, (1 - max(var(--x), -1 * var(--x))) * 1000, 1) + clamp(0, (var(--x) - 3) * 1000, 1));
	}
	:global(:root:is(.theme-move, [data-pref-hour])) .light {
		opacity: clamp(0, min(var(--x), (2 - var(--x)) * 1000), 1);
	}
	:global(:root:is(.theme-move, [data-pref-hour])) .sunset {
		opacity: clamp(0, min(var(--x) - 1, (3 - var(--x)) * 1000), 1);
	}
	:global(:root:is(.theme-move, [data-pref-hour])) .dark {
		opacity: max(clamp(0, min(var(--x) - 2, 4 - var(--x)), 1), clamp(0, -1 * var(--x), 1));
	}
</style>
