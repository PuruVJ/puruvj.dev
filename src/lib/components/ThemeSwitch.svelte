<script lang="ts">
	// the theme chip: the four hours in the order the day meets them, sunrise, day, sunset, night,
	// with an ink thumb on the one in use, and a small 'device' cell before them. click an hour and
	// the thumb runs there, the page walking through every hour between. drag the thumb and the page
	// follows it through the day; let go between two hours and that in-between look is kept.
	// the first paint needs no js: css puts the thumb on <html data-pref-theme>, or on --theme-x for
	// a kept in-between look (both set before paint, see #lib/theme/daylight.ts).
	import { melter } from '#lib/theme/melt.ts';
	import { between_of, look } from '#lib/home/dusk.ts';
	import { mark_at, STOPS, paint, own_pos, following, preview, choose, follow_device, follow, india, readable } from '#lib/theme/daylight.ts';

	const LABEL = { sunrise: 'sunrise', light: 'day', sunset: 'sunset', dark: 'night' } as const;

	// what the island knows once awake: where the thumb is, and is the page following the device
	let pos = $state<number | null>(null);
	let auto = $state(true);
	const at = $derived(pos == null ? 1 : Math.round(pos));
	const whole = $derived(pos != null && Math.abs(pos - Math.round(pos)) < 1e-3);

	function chip(el: HTMLElement) {
		const track = el.querySelector<HTMLElement>('.track')!;
		const root = document.documentElement;
		const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
		const dark_mq = matchMedia('(prefers-color-scheme: dark)');
		const ac = new AbortController();
		const signal = ac.signal;

		const sync = () => {
			pos = own_pos();
			auto = following();
		};
		sync();

		// the look on screen right now: the thumb mid-run or mid-drag, or the reader's own
		let x: number | null = null;
		const now_pos = () => (((x ?? own_pos()) % 4) + 4) % 4;
		// where the thumb is while it runs: the looks go round a loop and the row of them does not
		let mark: number | null = null;

		// on every page but home (whose sun paints the walk), a tap fades one look into the other (see
		// #lib/theme/melt.ts). walking a long page through the hours restyles and redraws all of it every
		// frame, which a phone cannot do
		const home = () => !!document.querySelector('.sheet.home');
		const melt = melter(() => {
			const of = el.closest<HTMLElement>('.sheet');
			const css = 'position:absolute;left:0;top:0;width:100%;overflow:hidden;z-index:45';
			if (!of) return [];
			return [
				{ of, into: document.body, scroll: true, css },
				{ of, into: document.body, scroll: true, css, top: true },
			];
		});
		function fade(_to: number, then: () => void) {
			if (home()) return false;
			root.classList.add('theme-fade');
			melt.run(
				() => {
					x = null;
					then();
				},
				() => root.classList.remove('theme-fade'),
			);
			return true;
		}

		// dragged on a phone or a tablet, only the thumb moves under the finger: the page goes hour by
		// hour, and the hour is what is kept, as with the sun on the home page
		const narrow = matchMedia('(max-width: 1100px)');
		const stepped = () => narrow.matches && !still() && !home();
		let shown: number | null = null;
		function step_to(v: number) {
			root.classList.add('theme-move');
			el.style.setProperty('--theme-x', v.toFixed(3));
			const to = Math.round(v);
			if (to === shown || melt.waiting()) return;
			fade(to, () => {
				shown = to;
				x = drag ? v : null;
				const h = between_of(to);
				paint(look(h, h, 1));
				// the finger may have gone on to another hour by now
				setTimeout(() => drag?.on && x != null && step_to(x), 180);
			});
		}

		// run the thumb (and the page) from where it is to `to`, then keep `to` (or the device)
		let raf = 0;
		function go(to: number, then: () => void = () => choose(to), dragged = false) {
			cancelAnimationFrame(raf);
			const from = now_pos();
			// the short way round: from the night to the sunrise is one hour on, not three back
			let way = ((((to - from) % 4) + 6) % 4) - 2;
			if (dragged) way = to - from;
			// exactly opposite: the way the day goes
			else if (Math.abs(way + 2) < 1e-3) way = 2;
			const run = dragged ? undefined : { e: 0, to, auto: then === follow_device };
			const m0 = dragged ? from : (mark ?? +mark_at(from));
			const m1 = +mark_at(to);
			const d = Math.abs(way);
			if (still() || d < 1e-3) {
				if (run && home()) (run.e = 1), preview(to, m1, run);
				x = mark = null;
				return then();
			}
			if (!dragged && fade(to, then)) return;
			const ms = Math.min(760, 240 + 200 * d);
			const t0 = performance.now();
			const step = (t: number) => {
				const u = Math.min(1, (t - t0) / ms);
				// a gentle ease: a steep one rushes the light to dark turn, half way, into a flash
				const e = 0.5 - Math.cos(Math.PI * u) / 2;
				x = from + way * e;
				mark = dragged ? x : m0 + (m1 - m0) * e;
				if (run) run.e = e;
				if (u < 1) {
					preview(x, mark, run);
					raf = requestAnimationFrame(step);
				} else {
					if (run && home()) preview(to, m1, run);
					x = mark = null;
					then();
				}
			};
			raf = requestAnimationFrame(step);
		}

		// drag: pick up the thumb (or anywhere on the track) and slide it
		// on a phone or a tablet the chip is one big button. pressed, it opens into a sky across the
		// header, with the sun on its arc: slide it in the same press, or let go and tap an hour
		const peek = el.querySelector<HTMLElement>('.peek')!;
		let closing = 0;
		// open, the sky is in the browser's top layer: over the page, over the copy that fades as the look
		// changes (see melt.ts), and in neither
		const pane = el.querySelector<HTMLElement>('.pane')!;
		const touch_mq = matchMedia('(pointer: coarse) and (max-width: 1100px)');
		const layer = () => {
			if (!('showPopover' in pane)) return;
			if (touch_mq.matches) pane.setAttribute('popover', 'manual');
			else pane.removeAttribute('popover');
		};
		layer();
		touch_mq.addEventListener('change', layer, { signal });
		const open = (on: boolean) => {
			clearTimeout(closing);
			if (pane.hasAttribute('popover')) pane.togglePopover(on);
			el.classList.toggle('open', on);
			peek.setAttribute('aria-expanded', String(on));
		};
		const close_soon = (ms = 650) => {
			clearTimeout(closing);
			closing = window.setTimeout(() => open(false), ms);
		};
		let opening = false;
		let press: { id: number; x: number; y: number } | null = null;
		peek.addEventListener(
			'pointerdown',
			(e) => {
				if (e.button !== 0) return;
				// a touch is held by what it came down on: let it go, so the slide is the window's to see
				if (peek.hasPointerCapture(e.pointerId)) peek.releasePointerCapture(e.pointerId);
				// the click that ends this press may land on the hour that has opened under the finger
				opening = true;
				press = { id: e.pointerId, x: e.clientX, y: e.clientY };
				open(true);
				if (!home() && !still()) melt.arm();
			},
			{ signal },
		);
		addEventListener(
			'pointermove',
			(e) => {
				if (!press || press.id !== e.pointerId || Math.abs(e.clientX - press.x) < 10) return;
				// the press has become a slide: the sun comes to the finger
				press = null;
				cancelAnimationFrame(raf);
				const r = track.getBoundingClientRect();
				box = { left: r.left, cell: r.width / 4 };
				drag = { id: e.pointerId, x0: e.clientX, off: 0, on: true };
				x = now_pos();
				mark = null;
				shown = Math.abs(own_pos() - Math.round(own_pos())) < 1e-3 ? Math.round(own_pos()) : null;
				root.classList.add('theme-drag');
				slide(e);
			},
			{ signal },
		);
		addEventListener('pointermove', (e) => drag?.on && drag.id === e.pointerId && el.classList.contains('open') && e.target !== track && !track.contains(e.target as Node) && slide(e), { signal });
		for (const t of ['pointerup', 'pointercancel'] as const) addEventListener(t, () => ((press = null), opening && setTimeout(() => (opening = false), 350)), { signal });
		peek.addEventListener('click', (e) => e.detail === 0 && (open(true), el.querySelector<HTMLElement>('.row [tabindex="0"]')?.focus()), { signal });
		addEventListener('pointerdown', (e) => !el.contains(e.target as Node) && el.classList.contains('open') && open(false), { signal });
		el.addEventListener('keydown', (e) => e.key === 'Escape' && el.classList.contains('open') && (open(false), peek.focus()), { signal });
		addEventListener('scroll', () => el.classList.contains('open') && !drag && !press && open(false), { signal, passive: true });
		function slide(e: PointerEvent) {
			let v = Math.min(3, Math.max(0, under(e) + drag!.off));
			// a light pull at each hour, so a whole theme is easy to land on
			if (Math.abs(v - Math.round(v)) < 0.07) v = Math.round(v);
			x = v;
			if (stepped()) step_to(v);
			else preview(v);
		}

		let drag: { id: number; x0: number; off: number; on: boolean } | null = null;
		let swallow = false;
		// the track's box, read once when a drag starts, so a move never asks for layout
		let box = { left: 0, cell: 1 };
		const under = (e: PointerEvent) => (e.clientX - box.left) / box.cell - 0.5;
		track.addEventListener(
			'pointerdown',
			(e) => {
				if (e.button !== 0) return;
				cancelAnimationFrame(raf);
				const r = track.getBoundingClientRect();
				box = { left: r.left, cell: r.width / 4 };
				const v = under(e);
				const from = now_pos();
				// held on the thumb: it stays where it was grabbed. anywhere else: it comes to the pointer
				drag = { id: e.pointerId, x0: e.clientX, off: Math.abs(v - from) < 0.5 ? from - v : 0, on: false };
				x = from;
				mark = null;
			},
			{ signal },
		);
		track.addEventListener(
			'pointermove',
			(e) => {
				if (!drag || drag.id !== e.pointerId) return;
				if (!drag.on) {
					if (Math.abs(e.clientX - drag.x0) < 4) return;
					drag.on = true;
					// held only once it moves: a capture any sooner would take the click from the button
					track.setPointerCapture(e.pointerId);
					root.classList.add('theme-drag');
					shown = Math.abs(own_pos() - Math.round(own_pos())) < 1e-3 ? Math.round(own_pos()) : null;
				}
				slide(e);
			},
			{ signal },
		);
		const up = (e: PointerEvent) => {
			if (!drag || drag.id !== e.pointerId) return;
			const was = drag.on;
			drag = null;
			root.classList.remove('theme-drag');
			if (was) close_soon();
			if (!was) return (x = null);
			// the click that follows a drag is not a pick
			swallow = true;
			setTimeout(() => (swallow = false));
			const v = x!;
			if (el.style.getPropertyValue('--theme-x')) {
				const to = Math.round(v);
				const keep = () => {
					el.style.removeProperty('--theme-x');
					x = null;
					choose(to);
				};
				if (to === shown && !melt.waiting()) keep();
				else {
					el.style.setProperty('--theme-x', String(to));
					fade(to, keep);
				}
				return;
			}
			// let go where the words cannot be read: it runs on to the nearer look where they can
			go(readable(v), () => choose(v), true);
		};
		addEventListener('pointerup', up, { signal });
		addEventListener('pointercancel', up, { signal });

		el.addEventListener(
			'click',
			(e) => {
				const b = (e.target as Element).closest<HTMLButtonElement>('button');
				if (!b || swallow || opening || b === peek) return;
				close_soon();
				if (b.dataset.i != null) go(+b.dataset.i);
				else if (b.classList.contains('auto') && !following()) go(india().pos, follow_device);
			},
			{ signal },
		);

		// the radios: an arrow moves one hour and takes it at once
		el.addEventListener(
			'keydown',
			(e) => {
				const b = (e.target as Element).closest<HTMLButtonElement>('[role=radio]');
				if (!b) return;
				const c = now_pos();
				const to =
					e.key === 'ArrowRight' || e.key === 'ArrowDown'
						? Math.floor(c + 1e-3) + 1
						: e.key === 'ArrowLeft' || e.key === 'ArrowUp'
							? Math.ceil(c - 1e-3) - 1
							: e.key === 'Home'
								? 0
								: e.key === 'End'
									? 3
									: null;
				if (to == null) return;
				e.preventDefault();
				const t = Math.min(3, Math.max(0, to));
				el.querySelector<HTMLElement>(`[data-i='${t}']`)?.focus();
				go(t);
			},
			{ signal },
		);

		// a hand coming to the chip: the home page's mountain gets its paint for every hour ready
		const warm = () => dispatchEvent(new Event('daylight-warm'));
		// the copy a tap will need is made as the finger comes down
		el.addEventListener('pointerdown', () => home() || still() || melt.arm(), { signal });
		addEventListener('pointerup', () => setTimeout(() => root.matches('.theme-fade, .theme-drag, .theme-move') || melt.drop(), 400), { signal });
		el.addEventListener('pointerenter', warm, { signal });
		el.addEventListener('focusin', warm, { signal });

		// the look changed (here, on the sun, or the device turned dark or light)
		addEventListener('daylight', (e) => (e as CustomEvent).detail.pos == null && sync(), { signal });
		dark_mq.addEventListener('change', () => (follow(), sync()), { signal });
		// the hour in india moves on while the page is open, or while it was in the background
		const tick = () => document.hidden || (follow(), dispatchEvent(new Event('india')));
		document.addEventListener('visibilitychange', tick, { signal });
		const clock = setInterval(tick, 30_000);
		return () => {
			melt.flush();
			root.classList.remove('theme-fade');
			ac.abort();
			clearInterval(clock);
			clearTimeout(closing);
			cancelAnimationFrame(raf);
		};
	}
</script>

{#snippet icon(s: string)}
	{#if s === 'sunrise'}
		<!-- half a sun on the horizon, its rays out -->
		<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
			<path d="M4.8 11.5a3.2 3.2 0 0 1 6.4 0z" fill="currentColor" />
			<g stroke="currentColor" stroke-width="1.2" stroke-linecap="round" fill="none">
				<path d="M1.5 11.5h13M8 6.3V4.6M11.2 7.6l1.1-1.2M4.8 7.6 3.7 6.4M12.9 10.3l1.5-.4M3.1 10.3l-1.5-.4" />
			</g>
		</svg>
	{:else if s === 'light'}
		<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
			<circle cx="8" cy="8" r="3" fill="currentColor" />
			<path
				d="M8 1.3v1.5M8 13.2v1.5M1.3 8h1.5M13.2 8h1.5M3.27 3.27l1.06 1.06M11.67 11.67l1.06 1.06M3.27 12.73l1.06-1.06M11.67 4.33l1.06-1.06"
				stroke="currentColor"
				stroke-width="1.2"
				stroke-linecap="round"
			/>
		</svg>
	{:else if s === 'sunset'}
		<!-- a sun going down, cut by the lines of the water under it -->
		<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
			<path d="M3.6 9.4a4.4 4.4 0 0 1 8.8 0z" fill="currentColor" />
			<path d="M1.5 9.4h13M4.5 11.8h7M6.5 14h3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" fill="none" />
		</svg>
	{:else}
		<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
			<path d="M13.4 10.3A5.6 5.6 0 0 1 5.7 2.6a5.8 5.8 0 1 0 7.7 7.7z" fill="currentColor" />
		</svg>
	{/if}
{/snippet}

<div class="chip" role="radiogroup" aria-label="theme, by time of day" {@attach chip}>
	<!-- on a phone: the hour in use, said like a nav link. its name is "theme: day" -->
	<button type="button" class="peek" aria-expanded="false">
		<span class="vh">theme: </span>{#each STOPS as s (s)}<span class={s}>{@render icon(s)}<span class="word">{LABEL[s]}</span></span>{/each}
	</button>
	<div class="pane">
	<svg class="arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12.5 100Q50 -100 87.5 100" /></svg>
	<button type="button" class="auto" aria-pressed={auto} aria-label="follow the device's light or dark" title="your device's light or dark, india's hour">
		<!-- half light, half dark: the device decides -->
		<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
			<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.2" />
			<path d="M8 2.4a5.6 5.6 0 0 1 0 11.2z" fill="currentColor" />
		</svg>
	</button>
	<div class="track">
		<span class="thumb" aria-hidden="true"></span>
		<span class="row">
			{#each STOPS as s, i (s)}
				<button
					style:--k={i}
					type="button"
					role="radio"
					class="stop"
					data-i={i}
					aria-checked={!auto && whole && at === i}
					tabindex={at === i ? 0 : -1}
					aria-label={LABEL[s]}
					title={LABEL[s]}>{@render icon(s)}<small>{LABEL[s]}</small></button
				>
			{/each}
		</span>
		<!-- the same icons in paper, showing only where the thumb is, so they turn over under it -->
		<span class="row lit" aria-hidden="true">
			{#each STOPS as s, i (s)}<span class="stop" style:--k={i}>{@render icon(s)}</span>{/each}
		</span>
	</div>
	</div>
</div>

<style>
	.chip {
		/* one cell per hour */
		--c: 30px;
		/* where the thumb sits, from <html data-pref-theme>; a kept or moving look sets --theme-x */
		--i: 1;
		display: inline-flex;
		align-self: center;
		height: 24px;
		margin-block: -5px;
		border: 1px solid var(--rule);
		background: var(--paper);
		color: var(--ink-3);
		flex: none;
		-webkit-tap-highlight-color: transparent;
	}
	:global(:root[data-pref-theme='sunrise']) .chip {
		--i: 0;
	}
	:global(:root[data-pref-theme='sunset']) .chip {
		--i: 2;
	}
	:global(:root[data-pref-theme='dark']) .chip {
		--i: 3;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root[data-pref-theme='auto']) .chip {
			--i: 3;
		}
	}
	button {
		all: unset;
		box-sizing: border-box;
		cursor: pointer;
	}
	.auto {
		display: grid;
		place-items: center;
		width: 24px;
		border-right: 1px solid var(--rule);
		color: var(--ink-3);
	}
	.auto:hover {
		color: var(--ink);
	}
	.track {
		--x: clamp(0, var(--theme-x, var(--i)), 3);
		position: relative;
		display: flex;
		width: calc(4 * var(--c));
		touch-action: none;
	}
	.thumb {
		position: absolute;
		inset-block: 0;
		left: 0;
		width: var(--c);
		background: var(--ink);
		transform: translateX(calc(var(--x) * var(--c)));
		cursor: grab;
	}
	:global(.theme-drag),
	:global(.theme-drag) * {
		cursor: grabbing !important;
	}
	.row {
		position: relative;
		display: flex;
	}
	.stop {
		display: grid;
		place-items: center;
		width: var(--c);
		height: 100%;
	}
	.row:not(.lit) .stop:hover {
		color: var(--ink);
	}
	.lit {
		position: absolute;
		inset: 0;
		color: var(--paper);
		pointer-events: none;
		clip-path: inset(0 calc((3 - var(--x)) * var(--c)) 0 calc(var(--x) * var(--c)));
	}
	.stop:focus-visible,
	.auto:focus-visible {
		outline: 1.5px solid var(--ink);
		outline-offset: 3px;
	}
	svg {
		display: block;
	}
	/* following the device: the device cell is lit, and the thumb is only an outline on the hour the
	   device stands for, the light or dark it asks for */
	:global(:root[data-follow]:not(.theme-move)) .auto {
		background: var(--ink);
		color: var(--paper);
		cursor: default;
	}
	:global(:root[data-follow]:not(.theme-move)) .track {
		--x: var(--i);
	}
	:global(:root[data-follow]:not(.theme-move)) .thumb {
		background: none;
		box-shadow: inset 0 0 0 1px var(--ink);
	}
	:global(:root[data-follow]:not(.theme-move)) .lit {
		display: none;
	}
	:global(:root[data-follow]:not(.theme-move)) .row .stop {
		color: var(--ink-3);
	}
	@media (max-width: 760px), (max-width: 1000px) and (max-height: 500px) {
		.chip {
			--c: 28px;
		}
	}
	/* a finger needs more than the chip's 24px: each cell takes taps from a little above and below */
	@media (pointer: coarse) {
		.auto,
		.stop {
			position: relative;
		}
		.auto::after,
		.stop::after {
			content: '';
			position: absolute;
			inset: -10px 0;
		}
	}
	/* a kept look between two hours: at rest the thumb is a small tick on the chip's bottom edge, at
	   the exact spot between them, under the icons and never through one. while it is dragged or
	   running it is a cell again */
	:global(:root[data-pref-hour]:not([data-follow], .theme-move, .theme-drag)) .track {
		--x: clamp(-0.44, var(--theme-x, var(--i)), 3.44);
	}
	:global(:root[data-pref-hour]:not([data-follow], .theme-move, .theme-drag)) .thumb {
		left: calc(var(--c) / 2 - 1.5px);
		width: 3px;
		top: auto;
		height: 3px;
	}
	:global(:root[data-pref-hour]:not([data-follow], .theme-move, .theme-drag)) .lit {
		display: none;
	}
	/* the chip's edge stays visible on every hour, even where the rule colour is close to the paper */
	.chip {
		border-color: color-mix(in srgb, var(--rule), var(--ink) 30%);
	}
	.pane {
		display: inline-flex;
		height: 100%;
	}
	.peek,
	.arc,
	small {
		display: none;
	}
	/* a finger: one big button, that opens into a sky */
	@media (pointer: coarse) and (max-width: 1100px) {
		/* no box: the hour's icon and its name, in the nav's type, with the nav's hairline under the
		   word. the button is 44px tall, the header row's own height, so a thumb can't miss it */
		.chip {
			position: relative;
			height: 44px;
			margin-block: -14px;
			margin-right: -8px;
			border: 0;
			background: none;
		}
		.peek {
			display: flex;
			align-items: center;
			height: 44px;
			padding-inline: 8px;
			font-family: var(--sans);
			font-size: 15px;
			font-weight: 500;
			letter-spacing: -0.01em;
			line-height: 1;
			color: var(--ink-2);
			touch-action: none;
			transition: color 0.15s;
		}
		.peek > span:not(.vh) {
			display: none;
			align-items: center;
			gap: 6px;
		}
		.peek :global(svg) {
			width: 16px;
			height: 16px;
			flex: none;
		}
		.word {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.32em;
			text-decoration-color: color-mix(in srgb, currentColor 30%, transparent);
		}
		.peek:hover,
		.chip:global(.open) .peek {
			color: var(--ink);
		}
		.chip:global(.open) .word {
			text-decoration-color: currentColor;
		}
		/* on the home page it sits in a row of small mono labels: it takes their type */
		:global(.hd) .peek {
			font: inherit;
			letter-spacing: inherit;
			color: inherit;
		}
		:global(.hd) .peek :global(svg) {
			width: 13px;
			height: 13px;
		}
		.peek:focus-visible {
			outline: 1.5px solid var(--ink);
			outline-offset: -4px;
		}
		:global(:root[data-pref-theme='sunrise']) .peek .sunrise,
		:global(:root:is([data-pref-theme='light'], [data-pref-theme='auto'], :not([data-pref-theme]))) .peek .light,
		:global(:root[data-pref-theme='sunset']) .peek .sunset,
		:global(:root[data-pref-theme='dark']) .peek .dark {
			display: flex;
		}
		@media (prefers-color-scheme: dark) {
			:global(:root:is([data-pref-theme='auto'], :not([data-pref-theme]))) .peek .light {
				display: none;
			}
			:global(:root:is([data-pref-theme='auto'], :not([data-pref-theme]))) .peek .dark {
				display: flex;
			}
		}
		.pane {
			--c: calc((100vw - 20px - 68px) / 4);
			position: fixed;
			z-index: 60;
			left: 10px;
			right: 10px;
			top: max(8px, env(safe-area-inset-top));
			height: 128px;
			border: 1px solid color-mix(in srgb, var(--rule), var(--ink) 30%);
			background: var(--paper);
			bottom: auto;
			width: auto;
			margin: 0;
			padding: 0;
			color: var(--ink-3);
			overflow: visible;
			visibility: hidden;
			opacity: 0;
			transform: translateY(-10px);
			transform-origin: 100% 0;
			transition:
				opacity 0.16s ease,
				transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1),
				visibility 0s 0.2s,
				background-color 0.34s ease-in-out,
				color 0.34s ease-in-out,
				border-color 0.34s ease-in-out;
		}
		.pane:global([popover]:not(:popover-open)) {
			display: none;
		}
		.pane:global([popover]:popover-open) {
			display: inline-flex;
		}
		@starting-style {
			.chip:global(.open) .pane:popover-open {
				opacity: 0;
				transform: translateY(-10px);
			}
		}
		.pane .thumb {
			transition: background-color 0.34s ease-in-out;
		}
		.chip:global(.open) .pane {
			visibility: visible;
			opacity: 1;
			transform: none;
			transition-delay: 0s;
		}
		.auto {
			width: 68px;
		}
		.auto :global(svg) {
			width: 24px;
			height: 24px;
		}
		.track {
			flex: 1;
			width: auto;
		}
		.row {
			width: 100%;
		}
		/* each hour stands on the arc: --k is its place, 0 to 3 */
		.stop {
			--y: calc(38px * (var(--k) - 1.5) * (var(--k) - 1.5) / 2.25 * 1);
			position: relative;
			width: 25%;
			height: 100%;
			padding: 0;
			place-items: start center;
		}
		.stop :global(svg) {
			margin-top: calc(26px + var(--y));
			width: 24px;
			height: 24px;
		}
		small {
			display: block;
			position: absolute;
			left: 0;
			right: 0;
			bottom: 10px;
			text-align: center;
			font: 10.5px/1 var(--mono);
			letter-spacing: 0;
		}
		.arc {
			display: block;
			position: absolute;
			left: 68px;
			right: 0;
			top: 38px;
			width: calc(100% - 68px);
			height: 38px;
			overflow: visible;
		}
		.arc path {
			fill: none;
			stroke: var(--ink-3);
			stroke-width: 1.2px;
			stroke-dasharray: 0 5px;
			stroke-linecap: round;
			vector-effect: non-scaling-stroke;
		}
		/* the sun in the hand */
		.thumb,
		:global(:root[data-pref-hour]:not([data-follow], .theme-move, .theme-drag)) .thumb {
			--d: calc(var(--x) - 1.5);
			left: calc(var(--c) / 2 - 26px);
			top: calc(12px + 38px * var(--d) * var(--d) / 2.25);
			bottom: auto;
			width: 52px;
			height: 52px;
			border-radius: 50%;
			transform: translateX(calc(var(--x) * var(--c)));
		}
		.lit,
		:global(:root[data-pref-hour]:not([data-follow], .theme-move, .theme-drag)) .lit {
			--d: calc(var(--x) - 1.5);
			display: flex;
			clip-path: circle(26px at calc(var(--c) * (var(--x) + 0.5)) calc(38px + 38px * var(--d) * var(--d) / 2.25));
		}
		.auto::after,
		.stop::after {
			content: none;
		}
	}
	@media (pointer: coarse) and (max-width: 1100px) and (prefers-reduced-motion: reduce) {
		.pane {
			transition: none;
		}
	}
</style>
