<script lang="ts">
	import {
		terrain,
		body,
		sky,
		arc_for,
		orbit,
		angle_of,
		on_circle,
		wheel_at,
		phase_of,
		clock,
		SILHOUETTE,
		CYCLE,
		STILL,
		VW,
		VH,
		type Arc,
		type Hand,
	} from './mountain.ts';
	import { hour_at, hour_of, look, oil_of, HOURS, THEME_KEYS, BODY_KEYS, type Hour } from './dusk.ts';

	// painted once on the server. the paint never moves, so it is drawn (rasterised) once per load,
	// resize or theme switch, and never while the sun travels.
	const painting = terrain();
	const sun = body('sun');
	const moon = body('moon');
	const s0 = sky(STILL);
	const path0 = orbit();
	// the same painting in each hour's tones (night, sunrise, day, sunset), as an image with the
	// tones baked in. a copy is only made the first time the sun is held into its hour, and fades in
	// over the reader's own painting as the page follows the sun. an image, not inline svg: its
	// thousand brush strokes then live in a document of their own, so the page's colours changing on
	// every frame of a drag never has to restyle them.
	const copy_paint = (h: Hour) => {
		const o: Record<string, string> = oil_of(h);
		const art = painting
			.replace(/class="tone-(\w+)"/g, (_, t) => `flood-color="${o[`--oil-${t}`]}"`)
			.replace(/class="sheen"/g, `lighting-color="${o['--oil-sheen']}"`);
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMaxYMax meet">${art}</svg>`;
		return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
	};

	/**
	 * the sky loop lives outside reactivity: it writes straight to the dom, never to $state.
	 * the sun and moon sit in their own svg, behind the paint, and the loop slides that whole svg with
	 * a css transform. that is compositor work only: the painted filters are never redrawn.
	 *
	 * the sun can be held. while it is, the loop stops, the sun follows the pointer round its arc,
	 * the arc shows as a dotted line, and the whole page takes the colours of that time of day. the
	 * sun and the moon then ride one wheel, half a turn apart: whichever is held is under the
	 * pointer, and the other is opposite it, down under the horizon or up in the sky. let
	 * go and the page eases back to its own theme, and the sun waits a moment, then travels on from
	 * where it was left.
	 */
	function sky_loop(mtn: HTMLDivElement) {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const dark_mq = matchMedia('(prefers-color-scheme: dark)');
		const root = document.documentElement;
		const block = mtn.closest<HTMLElement>('.b');
		const svg = mtn.querySelector<HTMLElement>('.sky')!;
		const sunS = svg.querySelector<SVGSVGElement>('.sun')!;
		const moonS = svg.querySelector<SVGSVGElement>('.moon')!;
		const own = mtn.querySelector<SVGSVGElement>('.paint')!;
		const veil = mtn.querySelector<SVGSVGElement>('.veil')!;
		// the copies, stacked over the reader's own painting and under the veil. each shows once its
		// image is ready
		const copies = new Map(
			HOURS.map((h) => {
				const im = document.createElement('img');
				im.className = 'paint copy';
				im.alt = '';
				im.hidden = true;
				im.decoding = 'async';
				im.onload = () => (im.hidden = false);
				veil.before(im);
				return [h, im] as const;
			}),
		);
		const wake = (h: Hour) => {
			const im = copies.get(h)!;
			if (!im.src) im.src = copy_paint(h);
		};
		// the reader's own painting as an image too (the copy in their own hour's tones), laid just
		// over it. while the sun is held it stands in for the inline painting, which is taken out of
		// the page, so the colours changing on every frame never restyle its thousand strokes
		const mine = document.createElement('img');
		mine.className = 'paint copy';
		mine.alt = '';
		mine.hidden = true;
		mine.decoding = 'async';
		own.after(mine);
		let mine_hour: Hour | null = null;
		let mine_ok = false;
		mine.onload = () => {
			mine_ok = true;
			mine.hidden = false;
		};
		const wake_own = () => {
			const h = own_hour();
			wake(h);
			if (mine_hour === h) return;
			mine_hour = h;
			mine_ok = false;
			mine.hidden = true;
			mine.src = copies.get(h)!.src;
		};
		// css values written last, so a frame only touches what has changed
		const wrote = new Map<string, string>();
		const put = (el: ElementCSSInlineStyle, n: string, v: string) => {
			const key = (el === root ? 'r' : el === svg ? 's' : el === veil ? 'v' : 'b') + n;
			if (wrote.get(key) === v) return;
			wrote.set(key, v);
			el.style.setProperty(n, v);
		};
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
			kick();
		});
		ro.observe(mtn);

		let p = STILL;
		let t0 = performance.now() - STILL * CYCLE;
		let day = s0.day;
		let behind = false;
		// are both bodies out on the wheel (while held), or only the one the sky loop carries?
		let both = false;
		// after a release the sun waits here until this time
		let rest = 0;
		// what is holding the sun: a pointer (its id), the keyboard, or nothing. `w` is the wheel's
		// turn (the sun's angle round the hub, in degrees), and `hand` the body under the pointer
		let held: { by: number | 'key'; hand: Hand; off: number; w: number } | null = null;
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
			if (held && p !== said) say();
			if (k > 0) theme();
			else if (themed) untheme();
			if (!still || k !== k_to) kick();
		}

		// each body is its own layer, slid with a css transform from where the server painted it: the
		// compositor moves it, and its painted filter is never drawn again
		const slide = (el: Element & ElementCSSInlineStyle, x: number, y: number) =>
			(el.style.transform = `translate(${((x - s0.x) * s).toFixed(1)}px, ${((y - s0.y) * s).toFixed(1)}px)`);

		function draw() {
			const b = sky(p, arc);
			let at: { x: number; y: number } = b;
			if (held) {
				// both bodies out on the wheel, half a turn apart. the sky is clipped at the horizon
				// while held, so the one under it is hidden
				if (!both) {
					both = true;
					sunS.style.display = '';
					moonS.style.display = '';
				}
				const sp = on_circle(held.w, arc);
				const mp = on_circle(held.w + 180, arc);
				slide(sunS, sp.x, sp.y);
				slide(moonS, mp.x, mp.y);
				at = held.hand === 'sun' ? sp : mp;
			} else {
				if (both) {
					both = false;
					day = !b.day;
				}
				if (b.day !== day) {
					day = b.day;
					sunS.style.display = day ? '' : 'none';
					moonS.style.display = day ? 'none' : '';
				}
				slide(day ? sunS : moonS, b.x, b.y);
			}
			grip.style.transform = `translate(${(ox + at.x * s).toFixed(1)}px, ${(oy + at.y * s).toFixed(1)}px)`;
			if (block) put(block, '--n', b.night.toFixed(3));
			const hid = !held && pen.isPointInPath(hill, b.x, b.y);
			if (hid !== behind) grip.classList.toggle('behind', (behind = hid));
		}

		const own_hour = () => hour_of(root.getAttribute('data-pref-theme'), dark_mq.matches);

		function theme() {
			// every token of the page is written here, once a frame, and only if it has changed
			const L = look(own_hour(), hour_at(p), k);
			for (const [n, v] of L.vars) put(root, n, v);
			for (const [n, v] of L.body) put(n === '--m-dusk' ? veil : svg, n, v);
			put(veil, '--veil', L.veil.toFixed(3));
			put(root, 'color-scheme', L.dark ? 'dark' : 'light');
			// the low light along the bottom of the window: it darkens a light page, lights a dark one
			put(root, '--glow-blend', L.dark ? 'screen' : 'multiply');
			if (!themed) root.classList.add('glow', 'sun-led');
			// the copies are stacked over the reader's own painting, and each is faded so that what
			// shows of it is its weight. a layer that is mostly covered fades out under the ones above
			// it, so where they thin to nothing at the left edge, its tones do not show through.
			let sum = L.own;
			const o_own = Math.min(1, 2 * sum).toFixed(3);
			// while held, the image of the reader's own painting stands in for it
			const swap = !!held && mine_ok && mine_hour === own_hour();
			if (swap !== (own.style.display === 'none')) own.style.display = swap ? 'none' : '';
			own.style.opacity = o_own;
			mine.style.opacity = swap ? o_own : '0';
			for (const h of HOURS) {
				const w = L.weights[h] ?? 0;
				const el = copies.get(h)!;
				if (w > 0.001) wake(h);
				sum += w;
				const o = sum > 0 ? (w / sum) * Math.min(1, 2 * sum) : 0;
				el.style.opacity = o.toFixed(3);
			}
			themed = true;
		}

		function untheme() {
			for (const n of THEME_KEYS) root.style.removeProperty(n);
			for (const n of BODY_KEYS) svg.style.removeProperty(n);
			veil.style.removeProperty('--m-dusk');
			veil.style.removeProperty('--veil');
			root.style.removeProperty('color-scheme');
			root.style.removeProperty('--glow-blend');
			root.classList.remove('glow', 'sun-led');
			for (const el of copies.values()) el.style.opacity = '';
			own.style.opacity = '';
			own.style.display = '';
			mine.style.opacity = '';
			for (const key of [...wrote.keys()]) if (key[0] !== 'b') wrote.delete(key);
			themed = false;
		}

		// the copies for the hours either side of where the sun is now, so the first move is smooth
		function wake_twin() {
			const h = hour_at(p);
			wake(h.a);
			wake(h.b);
			wake_own();
		}

		// the body the sky shows at phase p: the sun by day, the moon by night
		const lead = (): Hand => (sky(p, arc).day ? 'sun' : 'moon');

		function hold(by: number | 'key', hand: Hand = lead(), off = 0) {
			wake_twin();
			const was = held;
			held = { by, hand, off, w: held && by !== 'key' ? held.w : wheel_at(p, arc) };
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
			held = null;
			box = null;
			mtn.classList.remove('held');
			block?.classList.remove('sun-held');
			grip.classList.remove('held');
			// the reader's own painting comes back first, under the copies, before they fade
			own.style.display = '';
			const now = performance.now();
			rest = now + 700;
			t0 = rest - p * CYCLE;
			k_from = k;
			k_to = 0;
			k_at = now;
			kick();
		}

		const angle = (e: PointerEvent) =>
			angle_of((e.clientX - box!.left - ox) / s, (e.clientY - box!.top - oy) / s, arc);

		let said = STILL;
		function say() {
			said = p;
			grip.setAttribute('aria-valuenow', String(Math.round(p * 100)));
			grip.setAttribute('aria-valuetext', clock(p));
		}

		const ac = new AbortController();
		const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void) =>
			grip.addEventListener(t, f, { signal: ac.signal });

		on('pointerenter', wake_twin);
		on('pointerdown', (e) => {
			if (e.button !== 0 || (held && held.by !== 'key')) return;
			e.preventDefault();
			grip.setPointerCapture(e.pointerId);
			box = mtn.getBoundingClientRect();
			// the grip sits on the body the sky shows; hold it where it was grabbed, so it does not
			// jump to the pointer
			const hand = held ? held.hand : lead();
			const w = held ? held.w : wheel_at(p, arc);
			hold(e.pointerId, hand, w + (hand === 'sun' ? 0 : 180) - angle(e));
		});
		on('pointermove', (e) => {
			if (!held || held.by !== e.pointerId) return;
			// the held body is under the pointer; the sun is that, or half a turn from it
			held.w = angle(e) + held.off - (held.hand === 'sun' ? 0 : 180);
			p = phase_of(held.w, arc);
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
			// the keys turn the wheel by the clock; the grip follows whichever body is up
			held!.w = wheel_at(p, arc);
			held!.hand = lead();
			say();
			kick();
		});
		on('blur', () => held?.by === 'key' && release());

		say();
		grip.hidden = false;
		kick();
		return () => {
			ac.abort();
			for (const im of copies.values()) {
				if (im.src) URL.revokeObjectURL(im.src);
				im.remove();
			}
			mine.remove();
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
	<!-- the sun and the moon, each in a layer of its own. while held, the sky is cut off at the
	     horizon, so whichever is under it is hidden -->
	<div class="sky" aria-hidden="true">
		<div class="horizon">
			<svg class="sun" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" style:display={s0.day ? null : 'none'}>
				<g transform="translate({s0.x.toFixed(2)} {s0.y.toFixed(2)})">{@html sun}</g>
			</svg>
			<svg class="moon" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" style:display={s0.day ? 'none' : null}>
				<g transform="translate({s0.x.toFixed(2)} {s0.y.toFixed(2)})">{@html moon}</g>
			</svg>
		</div>
	</div>
	<svg class="orbit" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d={path0} /></svg>
	<div class="art">
		<svg class="paint" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">{@html painting}</svg>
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
		position: absolute;
		inset: 0;
	}
	/* the horizon is the bottom of the box (the drawing is pinned to it). this box reaches far up and
	   out to the sides, and down only to there; its svgs sit back where the sky's box is */
	.horizon {
		position: absolute;
		inset: -200vh -200vw 0 -200vw;
	}
	.horizon svg {
		inset: 200vh 200vw 0 200vw;
		width: calc(100% - 400vw);
		height: calc(100% - 200vh);
		will-change: transform;
	}
	.mtn:global(.held) .horizon {
		overflow: hidden;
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
	.art :global(.copy) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		opacity: 0;
		pointer-events: none;
	}
	.art :global(.copy[hidden]) {
		display: none;
	}
	/* the images hold no colours of the page's own, so a light/dark flip need not redraw them */
	.art :global(.copy) {
		color-scheme: only light;
	}
	/* while the page follows the sun its colours change on every frame, and it follows the sun
	   directly: an eased colour on a link or a line of the map would only lag behind, and restart
	   its transition every frame */
	:global(:root.sun-led *:not(.mtn, .mtn *)) {
		transition: none !important;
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
	.art :global(.paint) {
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
