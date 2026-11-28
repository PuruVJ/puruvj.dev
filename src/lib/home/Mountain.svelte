<script lang="ts">
	import {
		terrain,
		body,
		sky,
		arc_for,
		orbit,
		angle_of,
		angle_at,
		phase_at,
		clock,
		SILHOUETTE,
		CYCLE,
		STILL,
		VW,
		VH,
		type Arc,
		type Hand,
	} from './mountain.ts';
	import { hour_at, hour_of, look, oil_of, HOURS, BODY_KEYS, between_of, pos_at, phase_of, type Hour } from './dusk.ts';
	// theme-chip: the page's look is kept and painted by the shared engine, which the theme chip uses too
	import { own as own_look, paint, settle, choose, kept } from '$lib/theme/daylight.ts';

	// painted once on the server. the paint never moves, so it is drawn (rasterised) once per load,
	// resize or theme switch, and never while the sun travels.
	const painting = terrain();
	const sun = body('sun');
	const moon = body('moon');
	const s0 = sky(STILL);
	const path0 = orbit();
	// the same painting in each hour's tones (night, sunrise, day, sunset). a copy is only made the
	// first time the page is taken into its hour, and fades in over the reader's own painting.
	// theme-chip: each copy is an image, not inline svg: an image is drawn once and is never styled
	// again, so the page's tokens changing every frame (a drag of the chip or the sun) never reach its
	// thousands of brush strokes. its box runs past the left edge, where the back range goes on.
	const COPY_X = -240;
	const copy_src = (h: Hour) => {
		const o = oil_of(h);
		const tones = ['back', 'lit', 'shade', 'snow'].map((t) => `.tone-${t}{flood-color:${o[`--oil-${t}`]}}`).join('');
		const doc = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${COPY_X} 0 ${VW - COPY_X} ${VH}"><style>${tones}.sheen{lighting-color:${o['--oil-sheen']}}</style>${painting}</svg>`;
		return URL.createObjectURL(new Blob([doc], { type: 'image/svg+xml' }));
	};

	/**
	 * the sky loop lives outside reactivity: it writes straight to the dom, never to $state.
	 * the sun and moon sit in their own svg, behind the paint, and the loop slides that whole svg with
	 * a css transform. that is compositor work only: the painted filters are never redrawn.
	 *
	 * the sun can be held. while it is, the loop stops, the sun follows the pointer round its arc,
	 * the arc shows as a dotted line, and the whole page takes the colours of that time of day. let
	 * go and the page eases back to its own theme, and the sun waits a moment, then travels on from
	 * where it was left.
	 */
	function sky_loop(mtn: HTMLDivElement) {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const block = mtn.closest<HTMLElement>('.b');
		const svg = mtn.querySelector<SVGSVGElement>('.sky')!;
		const sunG = svg.querySelector<SVGGElement>('.sun')!;
		const moonG = svg.querySelector<SVGGElement>('.moon')!;
		const own = mtn.querySelector<SVGSVGElement>('.paint')!;
		const veil = mtn.querySelector<SVGSVGElement>('.veil')!;
		const copies = new Map(
			HOURS.map((h) => [h, mtn.querySelector<HTMLImageElement>(`.copy[data-hour='${h}']`)!]),
		);
		// theme-chip: make an hour's copy (once); is it drawn yet?
		const make = (h: Hour) => {
			const el = copies.get(h)!;
			if (!el.src) {
				// drawn: paint the look again, with it
				el.onload = () => ((rested = undefined), kick());
				el.src = copy_src(h);
			}
			return el;
		};
		const ready = (h: Hour) => copies.get(h)!.complete && copies.get(h)!.naturalWidth > 0;
		const dark_mq = matchMedia('(prefers-color-scheme: dark)');
		const grip = mtn.nextElementSibling!.querySelector<HTMLElement>('.grip')!;
		const ring = mtn.querySelector<SVGPathElement>('.orbit path')!;
		const head = block?.querySelector<HTMLElement>(':scope > .h');
		// is the sun behind the mountain? then it cannot be picked up
		const hill = new Path2D(SILHOUETTE);
		const pen = document.createElement('canvas').getContext('2d')!;

		// px per viewBox unit ('meet' scales by the tighter side), and where the drawing starts in the
		// box ('xMaxYMax' pins it to the bottom right)
		let s = 1;
		let ox = 0;
		let oy = 0;
		// the circle the sun rides, made to fit the name block as it is laid out right now
		let arc: Arc | undefined;
		const ro = new ResizeObserver(() => {
			const w = mtn.clientWidth;
			const h = mtn.clientHeight;
			s = Math.min(w / VW, h / VH);
			ox = w - VW * s;
			oy = h - VH * s;
			if (block) {
				// in the painting's units: the feet sit 20px outside the block's sides, and the top
				// of the arc leaves the whole sun clear under the header
				const m = mtn.getBoundingClientRect();
				const b = block.getBoundingClientRect();
				const u = (px: number) => px / s;
				const under = head ? head.getBoundingClientRect().bottom + 12 : b.top + 56;
				arc = arc_for(u(b.left - m.left - ox - 20), u(b.right - m.left - ox + 20), u(under - m.top - oy) + 15);
				ring.setAttribute('d', orbit(arc));
			}
			grip.style.setProperty('--g', `${Math.max(48, Math.round(44 * s))}px`);
			mtn.style.setProperty('--ps', s.toFixed(4));
			kick();
		});
		ro.observe(mtn);

		let p = STILL;
		let t0 = performance.now() - STILL * CYCLE;
		let day = s0.day;
		let behind = false;
		// after a release the sun waits here until this time
		let rest = 0;
		// what is holding the sun: a pointer (its id), the keyboard, or nothing
		let held: { by: number | 'key' | 'chip'; hand: Hand; off: number } | null = null;
		// theme-chip: while the chip is dragged, the look it shows (a pos), which the sun follows
		let ext: number | null = null;
		// theme-chip: the reader's kept look last painted at rest, so it is painted once, not every frame
		let rested: string | undefined;
		let box: DOMRect | null = null;
		// how far the page follows the sun: 0 is the reader's own theme, 1 is the sun's time of day
		let k = 0;
		let k_from = 0;
		let k_to = 0;
		let k_at = 0;
		let themed = false;

		let raf = 0;
		function kick() {
			if (!raf) raf = requestAnimationFrame(frame);
		}

		function frame(now: number) {
			raf = 0;
			if (!held && !still && now >= rest) p = (((now - t0) / CYCLE) % 1 + 1) % 1;
			if (k !== k_to) {
				const t = still ? 1 : Math.min(1, (now - k_at) / (k_to > k_from ? 420 : 1000));
				k = t >= 1 ? k_to : k_from + (k_to - k_from) * (1 - Math.pow(1 - t, 3));
			}
			draw();
			// theme-chip: a kept in-between look is the reader's own, so the mountain takes it at rest too
			if (k > 0 || kept() != null) theme();
			else if (themed) untheme();
			if (!still || k !== k_to) kick();
		}

		function draw() {
			const b = sky(p, arc);
			if (b.day !== day) {
				day = b.day;
				sunG.style.display = day ? '' : 'none';
				moonG.style.display = day ? 'none' : '';
			}
			svg.style.transform = `translate(${((b.x - s0.x) * s).toFixed(1)}px, ${((b.y - s0.y) * s).toFixed(1)}px)`;
			grip.style.transform = `translate(${(ox + b.x * s).toFixed(1)}px, ${(oy + b.y * s).toFixed(1)}px)`;
			block?.style.setProperty('--n', b.night.toFixed(3));
			const hid = pen.isPointInPath(hill, b.x, b.y);
			if (hid !== behind) grip.classList.toggle('behind', (behind = hid));
		}

		function theme() {
			// theme-chip: only when the look has moved (at rest it does not, so it is painted once)
			const at = [k, k ? (ext ?? p) : 0, kept(), document.documentElement.getAttribute('data-pref-theme')].join();
			if (at === rested) return;
			rested = at;
			const L = look(own_look(), ext != null ? between_of(ext) : hour_at(p), k);
			paint(L);
			if (ext != null) {
				document.documentElement.classList.add('theme-move');
				document.documentElement.style.setProperty('--theme-x', ext.toFixed(3));
			}
			for (const [n, v] of L.body) (n === '--m-dusk' ? veil : svg).style.setProperty(n, v);
			veil.style.setProperty('--veil', L.veil.toFixed(3));
			// the copies are stacked over the reader's own painting, and each is faded so that what
			// shows of it is its weight. a layer that is mostly covered fades out under the ones above
			// it, so where they thin to nothing at the left edge, its tones do not show through.
			// theme-chip: once the copy of the reader's own hour is drawn, it stands in for their own
			// painting, which is taken out (display: none), so it is not styled again every frame
			const oh = hour_of(document.documentElement.getAttribute('data-pref-theme'), dark_mq.matches);
			const swap = L.own > 0 && ready(oh);
			const weights = { ...L.weights };
			if (swap) weights[oh] = (weights[oh] ?? 0) + L.own;
			// until every copy that shows is drawn, the reader's own painting stays under them
			const covered = HOURS.every((h) => (weights[h] ?? 0) < 0.001 || ready(h));
			let sum = swap ? 0 : L.own;
			own.style.display = covered && (swap || L.own === 0) ? 'none' : '';
			own.style.opacity = covered ? Math.min(1, 2 * sum).toFixed(3) : '1';
			for (const h of HOURS) {
				const w = weights[h] ?? 0;
				const el = copies.get(h)!;
				if (w > 0.001) make(h);
				sum += w;
				const o = sum > 0 ? (w / sum) * Math.min(1, 2 * sum) : 0;
				el.style.opacity = o.toFixed(3);
			}
			themed = true;
		}

		function untheme() {
			settle();
			rested = undefined;
			for (const n of BODY_KEYS) svg.style.removeProperty(n);
			veil.style.removeProperty('--m-dusk');
			veil.style.removeProperty('--veil');
			for (const el of copies.values()) el.style.opacity = '';
			own.style.opacity = '';
			own.style.display = '';
			themed = false;
		}

		// the copies for the hours either side of where the sun is now, so the first move is smooth
		function wake_twin() {
			const h = hour_at(p);
			for (const x of [h.a, h.b, hour_of(document.documentElement.getAttribute('data-pref-theme'), dark_mq.matches)]) make(x);
		}

		function hold(by: number | 'key' | 'chip', off = 0) {
			wake_twin();
			const was = held;
			held = { by, hand: sky(p, arc).day ? 'sun' : 'moon', off };
			if (was) return;
			mtn.classList.add('held');
			block?.classList.add('sun-held');
			grip.classList.add('held');
			k_from = k;
			k_to = 1;
			k_at = performance.now();
			kick();
		}

		function release() {
			if (!held) return;
			const by = held.by;
			held = null;
			box = null;
			mtn.classList.remove('held');
			block?.classList.remove('sun-held');
			grip.classList.remove('held');
			const now = performance.now();
			rest = now + 700;
			t0 = rest - p * CYCLE;
			// theme-chip: the page stays at the time the sun was let go, and that look is kept (the chip
			// keeps its own). it is the reader's look now, so there is nothing to ease back to.
			if (by !== 'chip') choose(pos_at(p));
			k = k_from = k_to = 0;
			rested = undefined;
			kick();
		}


		const angle = (e: PointerEvent) =>
			angle_of((e.clientX - box!.left - ox) / s, (e.clientY - box!.top - oy) / s, arc);

		function say() {
			grip.setAttribute('aria-valuenow', String(Math.round(p * 100)));
			grip.setAttribute('aria-valuetext', clock(p));
		}

		const ac = new AbortController();
		const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void) =>
			grip.addEventListener(t, f, { signal: ac.signal });

		// theme-chip: a hand near the chip: make every hour's copy now, so none is first drawn mid-drag
		addEventListener(
			'daylight-warm',
			() => {
				for (const h of HOURS) make(h);
			},
			{ signal: ac.signal },
		);

		// theme-chip: the chip being dragged tells where its look is; the sun goes to that time of day.
		// null: it was let go (and has kept its look), or the look changed some other way.
		addEventListener(
			'daylight',
			(e) => {
				const pos = (e as CustomEvent<{ pos: number | null }>).detail.pos;
				if (pos == null) {
					ext = null;
					if (held?.by === 'chip') release();
					rested = undefined;
					return kick();
				}
				// the sun paints the page for the chip, so the page is written once a frame
				e.preventDefault();
				ext = pos;
				p = phase_of(pos);
				if (!held) hold('chip');
				k = k_from = k_to = 1;
				say();
				kick();
			},
			{ signal: ac.signal },
		);

		on('pointerenter', wake_twin);
		on('pointerdown', (e) => {
			if (e.button !== 0 || (held && held.by !== 'key')) return;
			e.preventDefault();
			grip.setPointerCapture(e.pointerId);
			box = mtn.getBoundingClientRect();
			const hand: Hand = sky(p, arc).day ? 'sun' : 'moon';
			// hold it where it was grabbed, so it does not jump to the pointer
			hold(e.pointerId, angle_at(p, hand, arc) - angle(e));
		});
		on('pointermove', (e) => {
			if (!held || held.by !== e.pointerId) return;
			p = phase_at(angle(e) + held.off, held.hand, arc);
			say();
			kick();
		});
		const up = (e: PointerEvent) => held?.by === e.pointerId && release();
		on('pointerup', up);
		on('pointercancel', up);
		on('lostpointercapture', up);
		on('keydown', (e) => {
			// a quarter of an hour a press, or two hours with shift
			const step = e.shiftKey ? 1 / 12 : 1 / 96;
			const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
			if (e.key === 'Escape') return release();
			if (!dir) return;
			e.preventDefault();
			if (!held) hold('key');
			p = (((p + dir * step) % 1) + 1) % 1;
			say();
			kick();
		});
		on('blur', () => held?.by === 'key' && release());

		say();
		grip.hidden = false;
		kick();
		return () => {
			ac.abort();
			block?.classList.remove('sun-held');
			cancelAnimationFrame(raf);
			ro.disconnect();
			if (themed) untheme();
		};
	}
</script>

<div class="mtn" {@attach sky_loop}>
	<!-- back to front: the sky (sun or moon), the guide it rides on, the painting (and its copies in
	     each hour's tones), and a veil that dims it all at night. while the sun is held, the sky and the
	     guide rise over everything in the block, the words and the paint too -->
	<svg class="sky" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
		<g class="sun" transform="translate({s0.x.toFixed(2)} {s0.y.toFixed(2)})" style:display={s0.day ? null : 'none'}>
			{@html sun}
		</g>
		<g class="moon" transform="translate({s0.x.toFixed(2)} {s0.y.toFixed(2)})" style:display={s0.day ? 'none' : null}>
			{@html moon}
		</g>
	</svg>
	<svg class="orbit" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d={path0} /></svg>
	<div class="art">
		<svg class="paint" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">{@html painting}</svg>
		{#each HOURS as h (h)}
			<img class="copy" data-hour={h} alt="" aria-hidden="true" decoding="async" />
		{/each}
		<svg class="veil" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d={SILHOUETTE} /></svg>
	</div>
</div>
<!-- the handle: an invisible ring round the sun that follows it, in a layer of its own over the
     words (the name runs the full width of the block). it wakes with the island. -->
<div class="hand">
	<div
		class="grip"
		role="slider"
		tabindex="0"
		aria-label="time of day"
		aria-valuemin={0}
		aria-valuemax={100}
		aria-valuenow={Math.round(STILL * 100)}
		aria-valuetext={clock(STILL)}
		hidden
	></div>
</div>

<style>
	/* the handle's layer covers the same box as the painting, over the words; only the ring round
	   the sun takes the pointer */
	.mtn,
	.hand {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 100%;
		height: 92%;
		pointer-events: none;
	}
	.hand {
		z-index: 2;
	}
	:global(.sun-held) > .hand {
		z-index: 6;
	}
	/* paint tones: greys on paper by day, charcoal greys in the dark. each is rgb(v, v-1, v-4). */
	.mtn {
		--oil-back: rgb(228 227 224);
		--oil-lit: rgb(217 216 213);
		--oil-shade: rgb(184 183 180);
		--oil-snow: rgb(250 249 246);
		--oil-sun: rgb(218 217 214);
		--oil-moon: rgb(174 173 170);
		--oil-sheen: #fff;
		--m-dusk: #8f8d86;
		--veil: 0.26;
	}
	/* the painting is a layer of its own, so the night veil only darkens the paint under it. the
	   box round it all (.mtn) is not one: that lets the sky and the guide step out over the words
	   while the sun is held, and back under the paint when it is let go */
	.art {
		position: absolute;
		inset: 0;
		z-index: 0;
		isolation: isolate;
	}
	.sky,
	.orbit {
		z-index: 0;
		/* on letting go they wait for the guide to fade, then drop back behind the paint */
		transition:
			opacity 0.25s ease,
			z-index 0s 0.25s;
	}
	.mtn:global(.held) .sky,
	.mtn:global(.held) .orbit {
		z-index: 5;
		transition:
			opacity 0.25s ease,
			z-index 0s;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-pref-theme='light'], [data-pref-theme='sunrise'])) .mtn {
			--oil-back: rgb(29 28 25);
			--oil-lit: rgb(50 49 46);
			--oil-shade: rgb(33 32 29);
			--oil-snow: rgb(111 110 107);
			--oil-sun: rgb(59 58 55);
			--oil-moon: rgb(201 200 197);
			--oil-sheen: #555;
			--m-dusk: #000;
			--veil: 0.3;
		}
	}
	:global(:root[data-pref-theme='dark']) .mtn {
		--oil-back: rgb(29 28 25);
		--oil-lit: rgb(50 49 46);
		--oil-shade: rgb(33 32 29);
		--oil-snow: rgb(111 110 107);
		--oil-sun: rgb(59 58 55);
		--oil-moon: rgb(201 200 197);
		--oil-sheen: #555;
		--m-dusk: #000;
		--veil: 0.3;
	}
	/* sunrise: a cold blue range, its lit face and snow catching the orange of the low sun */
	:global(:root[data-pref-theme='sunrise']) .mtn {
		--oil-back: rgb(212 218 227);
		--oil-lit: rgb(234 208 188);
		--oil-shade: rgb(162 172 188);
		--oil-snow: rgb(253 238 222);
		--oil-sun: rgb(242 176 122);
		--oil-moon: rgb(170 177 188);
		--oil-sheen: #fff3e4;
		--m-dusk: #5d6b82;
		--veil: 0.22;
	}
	/* sunset: a deep wine range, its lit face and snow red with the last of the light */
	:global(:root[data-pref-theme='sunset']) .mtn {
		--oil-back: rgb(46 26 29);
		--oil-lit: rgb(112 47 39);
		--oil-shade: rgb(39 22 27);
		--oil-snow: rgb(198 112 92);
		--oil-sun: rgb(170 62 42);
		--oil-moon: rgb(220 198 188);
		--oil-sheen: #b0604f;
		--m-dusk: #000;
		--veil: 0.3;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		/* the back range runs on past the left edge of the drawing; the block clips it */
		overflow: visible;
	}
	.sky {
		will-change: transform;
	}
	/* the path the sun rides, shown only while it is held, over the paint and the words */
	.orbit {
		opacity: 0;
	}
	.orbit path {
		fill: none;
		stroke: var(--ink);
		stroke-opacity: 0.4;
		stroke-width: 1.2px;
		stroke-linecap: round;
		stroke-dasharray: 0 5px;
		vector-effect: non-scaling-stroke;
	}
	.mtn:global(.held) .orbit {
		opacity: 1;
	}
	/* each hour's tones (set on the copy from dusk.ts), faded in as the page follows the sun: an
	   opacity, never a repaint */
	.copy {
		opacity: 0;
	}
	/* theme-chip: a copy is an image the size the painting is drawn at, pinned to the bottom right
	   like the painting ('meet', 'xMaxYMax'), and running on to the left (640 by 300: VW - COPY_X by VH) */
	img.copy {
		position: absolute;
		right: 0;
		bottom: 0;
		width: calc(var(--ps, 1) * 640px);
		height: calc(var(--ps, 1) * 300px);
		max-width: none;
		display: block;
		pointer-events: none;
		will-change: transform;
	}
	.grip {
		position: absolute;
		left: 0;
		top: 0;
		width: var(--g, 56px);
		height: var(--g, 56px);
		margin: calc(var(--g, 56px) / -2) 0 0 calc(var(--g, 56px) / -2);
		border-radius: 50%;
		pointer-events: auto;
		cursor: grab;
		touch-action: none;
		-webkit-tap-highlight-color: transparent;
		will-change: transform;
	}
	.grip[hidden] {
		display: none;
	}
	.grip:global(.behind) {
		pointer-events: none;
	}
	.grip:global(.held) {
		cursor: grabbing;
	}
	@media (prefers-reduced-motion: reduce) {
		.sky,
		.orbit,
		.mtn:global(.held) .sky,
		.mtn:global(.held) .orbit {
			transition: none;
		}
	}
	/* its own layer, so the sun sliding behind it never asks it to be painted again */
	.paint {
		will-change: transform;
	}
	.mtn :global(.tone-back) {
		flood-color: var(--oil-back);
	}
	.mtn :global(.tone-lit) {
		flood-color: var(--oil-lit);
	}
	.mtn :global(.tone-shade) {
		flood-color: var(--oil-shade);
	}
	.mtn :global(.tone-snow) {
		flood-color: var(--oil-snow);
	}
	.mtn :global(.tone-sun) {
		flood-color: var(--oil-sun);
	}
	.mtn :global(.tone-moon) {
		flood-color: var(--oil-moon);
	}
	.mtn :global(.sheen) {
		lighting-color: var(--oil-sheen);
	}
	/* night falls as a veil over the painting: a css opacity, so it costs no repaint of the paint */
	.veil {
		fill: var(--m-dusk);
		opacity: calc(var(--n, 0) * var(--veil));
		mix-blend-mode: multiply;
	}
	@media (max-width: 760px) {
		/* on a phone the mountain sits above the name, not behind it */
		.mtn,
		.hand {
			top: 48px;
			bottom: auto;
			width: 100%;
			height: 230px;
		}
		.art {
			/* no hard floor under the hills: their feet melt into the page */
			mask-image: linear-gradient(to bottom, #000 62%, transparent);
		}
	}
</style>
