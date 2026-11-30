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
		wheel_phase,
		clock,
		SILHOUETTE,
		STILL,
		ARC,
		DAY_PART,
		VW,
		VH,
		type Arc,
		type Hand,
	} from './mountain.ts';
	import { hour_at, hour_of, look, oil_of, HOURS, BODY_KEYS, between_of, hold as hold_hour, pos_at, phase_of, ORDER, type Hour } from './dusk.ts';
	// theme-chip: the page's look is kept and painted by the shared engine, which the theme chip uses too
	import { melter } from '#lib/theme/melt.ts';
	import { type Run, own as own_look, paint, settle, choose, kept, following, own_pos, india, readable } from '#lib/theme/daylight.ts';
	import { script } from 'ogygia';

	// painted once on the server. the paint never moves, so it is drawn (rasterised) once per load,
	// resize or theme switch, and never while the sun travels.
	const painting = terrain();
	const sun = body('sun');
	const moon = body('moon');
	const s0 = sky(STILL);
	// on a phone or a tablet the painting is a picture, baked per hour (scripts/bake-mountain.ts): as
	// live svg its filters took safari a few hundred megabytes. only the one that shows is fetched
	const BAKED = import.meta.glob<string>('./range/*.avif', { eager: true, query: '?url', import: 'default' });
	const baked = (look: string, size: string) => BAKED[`./range/${look}-${size}.avif`];
	const still_art = ['sunrise', 'light', 'sunset', 'dark']
		.map(
			(l) =>
				`<picture class="still ${l}"><source media="(min-width: 761px)" srcset="${baked(l, 'tablet')}"><img src="${baked(l, 'phone')}" alt="" loading="lazy" decoding="async" onload="this.classList.add('in')"></picture>`,
		)
		.join('') +
		// lazy, so only the one that shows is fetched; but lazy waits for layout, and that picture is
		// often the biggest thing on a phone's first screen. this runs as the page is read, once the
		// css (and the look, set before paint) are known: the one that shows is fetched at once, first
		script(() => {
			for (const i of document.currentScript!.parentNode!.querySelectorAll('img'))
				if (getComputedStyle(i.parentNode as Element).display !== 'none') {
					i.loading = 'eager';
					i.fetchPriority = 'high';
				}
		});
	const LOOK_OF = { dawn: 'sunrise', day: 'light', dusk: 'sunset', night: 'dark' } as const;
	const path0 = orbit();
	// the same painting in each hour's tones (night, sunrise, day, sunset). the copies are made once,
	// a little after the page settles, and fade in over the reader's own painting.
	// theme-chip: each copy is a picture, not inline svg: it is drawn once and is never styled
	// again, so the page's tokens changing every frame (a drag of the chip or the sun) never reach its
	// thousands of brush strokes. its box runs past the left edge, where the back range goes on.
	// sun-ios: the picture is a canvas, drawn from the svg at the size it shows, pixel for pixel. an
	// svg image is only drawn the first time it shows, and safari draws its filters on the spot, so
	// a copy fading in at the grab stalled the page there; a canvas is drawn once, ahead of time.
	const COPY_X = -240;
	const COPY_W = VW - COPY_X;
	const copy_src = (h: Hour, w: number, ht: number) => {
		const o = oil_of(h);
		const tones = ['back', 'lit', 'shade', 'snow'].map((t) => `.tone-${t}{flood-color:${o[`--oil-${t}`]}}`).join('');
		const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${ht}" viewBox="${COPY_X} 0 ${COPY_W} ${VH}" preserveAspectRatio="none"><style>${tones}.sheen{lighting-color:${o['--oil-sheen']}}</style>${painting}</svg>`;
		return URL.createObjectURL(new Blob([doc], { type: 'image/svg+xml' }));
	};

	/**
	 * the sky loop lives outside reactivity: it writes straight to the dom, never to $state.
	 * the sun and moon sit in their own svg, behind the paint, and the loop slides that whole svg with
	 * a css transform. that is compositor work only: the painted filters are never redrawn.
	 *
	 * the sun can be held. while it is, the loop stops, the sun follows the pointer round its arc,
	 * the arc shows as a dotted line, and the whole page takes the colours of that time of day. the
	 * sun and the moon then ride one wheel, half a turn apart: whichever is held is under the
	 * pointer, and the other is opposite it, down under the horizon or up in the sky. let go and
	 * that look is kept, and the sun (or the moon) stays where it was left. it only travels again
	 * once the reader goes back to following their device.
	 */
	// where the sun was let go, kept beside the look it chose: many times of day share one look (all
	// of the middle of the day is 'day'), so the look alone cannot put the sun back where it was
	const SUN_KEY = 'og-pref-sun';
	function kept_phase(set?: number) {
		const pos = own_pos();
		try {
			const [a, b] = (localStorage.getItem(SUN_KEY) ?? '').split(' ').map(Number);
			if (Math.abs(a - pos) < 2e-3 && b >= 0 && b < 1) return b;
		} catch {}
		// a look chosen on the chip: where the chip puts the sun for it
		return phase_of(pos, set);
	}
	function keep_phase(p: number) {
		try {
			localStorage.setItem(SUN_KEY, `${own_pos().toFixed(3)} ${p.toFixed(5)}`);
		} catch {}
	}

	function sky_loop(mtn: HTMLDivElement) {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const block = mtn.closest<HTMLElement>('.b');
		const svg = mtn.querySelector<HTMLElement>('.sky')!;
		const sunS = svg.querySelector<SVGSVGElement>('.sun')!;
		const moonS = svg.querySelector<SVGSVGElement>('.moon')!;
		const own = mtn.querySelector<SVGSVGElement>('.paint')!;
		const still_box = mtn.querySelector<HTMLElement>('.stills')!;
		const veil = mtn.querySelector<SVGSVGElement>('.veil')!;
		const copies = new Map(
			HOURS.map((h) => [h, mtn.querySelector<HTMLCanvasElement>(`.copy[data-hour='${h}']`)!]),
		);
		// sun-ios: the size each copy was drawn at, and the size it is wanted at now (the canvas's
		// pixels: its box times the screen's pixel ratio)
		const drawn = new Map<Hour, string>();
		const busy = new Set<Hour>();
		// sun-ios: copies wanted, drawn one at a time with a frame between, so no one frame draws them all
		const queue: Hour[] = [];
		let drawing = false;
		const want = () => {
			const r = devicePixelRatio || 1;
			return [Math.round(COPY_W * s * r), Math.round(VH * s * r)];
		};
		// theme-chip: make an hour's copy (once, and again if the box changes size); is it drawn yet?
		const make = (h: Hour) => {
			if (!busy.has(h) && !ready(h)) busy.add(h), queue.push(h), pump();
		};
		function pump() {
			const h = queue.shift();
			if (drawing || !h) return h && queue.unshift(h);
			const [w, ht] = want();
			if (!w || !ht) return busy.delete(h);
			drawing = true;
			const el = copies.get(h)!;
			const img = new Image();
			const src = (img.src = narrow.matches
				? baked(LOOK_OF[h], matchMedia('(max-width: 760px)').matches ? 'phone' : 'tablet')
				: copy_src(h, w, ht));
			const next = () => {
				URL.revokeObjectURL(src);
				busy.delete(h);
				// the next one once the frame that drew this one has been shown
				requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => ((drawing = false), pump()), 60)));
			};
			img.decode().then(() => {
				if (ac.signal.aborted) return;
				const [w2, h2] = want();
				// the box changed while it loaded: it is drawn again at the new size
				if (w2 !== w || h2 !== ht) return next(), make(h);
				el.width = w;
				el.height = ht;
				el.getContext('2d')!.drawImage(img, 0, 0, w, ht);
				drawn.set(h, `${w} ${ht}`);
				next();
				// drawn: paint the look again, with it
				rested = undefined;
				if (!themed) rest_art();
				kick();
			}, next);
		}
		const ready = (h: Hour) => {
			const [w, ht] = want();
			return drawn.get(h) === `${w} ${ht}`;
		};
		const dark_mq = matchMedia('(prefers-color-scheme: dark)');
		const grip = mtn.nextElementSibling!.querySelector<HTMLElement>('.grip')!;
		const ring = mtn.querySelector<SVGPathElement>('.orbit path')!;
		const head = block?.querySelector<HTMLElement>(':scope > .room');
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
		let set: number | undefined;
		let rise = 0;
		let settled = false;
		// where india's hour puts it: the whole of the day (or the night) is spent in the open part of
		// the arc, from the edge of the block to the peak it sets behind, so it is never out of sight
		const sky_now = () => {
			const i = india();
			const end = (set ?? DAY_PART) / DAY_PART;
			const at = Math.min(0.9999, rise + i.v * (end - rise));
			return i.day ? at * DAY_PART : DAY_PART + at * (1 - DAY_PART);
		};
		const narrow = matchMedia('(max-width: 1100px)');
		// the horizon there, in the painting's units
		const FOOT = 203;
		const ro = new ResizeObserver(() => {
			if (!narrow.matches && sunS.style.opacity) {
				sunS.style.opacity = moonS.style.opacity = '';
				day = sky(p, arc).day;
				sunS.style.display = day ? '' : 'none';
				moonS.style.display = day ? 'none' : '';
			}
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
				// on a phone or a tablet the block is the whole width of the screen and the name is right
				// under the hills. the arc is as wide as the screen, its feet inside the edges (so the sun
				// can be picked up at either) and up at the hilltops, off the name. it crosses the peak:
				// in front of it in the hand, behind it left alone
				arc = narrow.matches
					? arc_for(u(b.left - m.left - ox + 28), u(b.right - m.left - ox - 28), u(under - m.top - oy) + 15, FOOT)
					: arc_for(u(b.left - m.left - ox - 20), u(b.right - m.left - ox + 20), u(under - m.top - oy) + 15);
				ring.setAttribute('d', orbit(arc));
				// the arc goes down behind the peak, so the sunset sun waits half behind its slope, where it
				// can be seen and picked up. `rise` is as far round as it first stands clear of the edge
				const was_set = set;
				set = undefined;
				rise = 0;
				while (rise < 0.3 && sky(rise * DAY_PART, arc).x < u(b.left - m.left - ox + 24)) rise += 0.004;
				{
					for (let v = 0.5; v < 1; v += 0.004) {
						const q = sky(v * DAY_PART, arc);
						if (pen.isPointInPath(hill, q.x, q.y)) {
							set = (v - 0.004) * DAY_PART;
							break;
						}
					}
				}
				if (set !== was_set && !held && !following()) p = kept_phase(set);
				settled = false;
			}
			grip.style.setProperty('--g', `${Math.max(48, Math.round(44 * s))}px`);
			mtn.style.setProperty('--ps', s.toFixed(4));
			// sun-ios: copies drawn at the old size are drawn again at this one
			for (const h of drawn.keys()) make(h);
			rested = undefined;
			if (!themed) rest_art();
			kick();
		});
		ro.observe(mtn);

		// a look the reader keeps (chosen on the chip, or where they let go of the sun) holds the sun
		// still at that time of day; following the device, it travels
		let roam = following();
		let p = roam ? sky_now() : kept_phase();
		let day = s0.day;
		let behind = false;
		// are both bodies out on the wheel (while held), or only the one the sky loop carries?
		let both = false;
		// what is holding the sun: a pointer (its id), the keyboard, the chip, or nothing. `w` is the
		// wheel's turn (the sun's angle round the hub, in degrees), and `hand` the body under the pointer
		let held: { by: number | 'key' | 'chip'; hand: Hand; off: number; w: number } | null = null;
		// theme-chip: while the chip is dragged, the look it shows (a pos), which the sun follows
		let ext: number | null = null;
		let ext_mark = 0;
		let going: { run: Run; from: number; d: number } | null = null;
		// theme-chip: the reader's kept look last painted at rest, so it is painted once, not every frame
		let rested: string | undefined;
		// sun-ios: the page's look last written onto it
		let painted: string | undefined;
		// in the hand on a phone or tablet, the hour the page is showing. a colour written to the page
		// redraws all of it, which costs a phone two frames, so there the page is not repainted as the
		// sun moves: it stays as it is, and when the sun comes to another hour the new look is drawn
		// once and the gpu fades it in, while the sun goes on under the finger
		let snap: number | null = null;
		let fading = false;
		const stepped = () => narrow.matches && !still;
		const near = () => Math.round(pos_at(p)) % 4;
		// one look melts into the next (see #lib/theme/melt.ts) under the sun and the path: a copy of the
		// name block inside it, below them; of the rest of the page, below the block; and of the header
		const home = block?.parentElement ?? null;
		const melt = melter(() => {
			if (!block || !home) return [];
			const r = block.getBoundingClientRect();
			const hd = home.querySelector<HTMLElement>(':scope > .hd')!;
			const t = hd.getBoundingClientRect();
			return [
				{ of: home, into: home, scroll: true, hide: '.sky, .orbit, .hd, .b-id', css: 'position:absolute;left:0;top:0;width:100%;overflow:hidden;z-index:5' },
				{ of: block, into: block, hide: '.sky, .orbit', css: `position:absolute;left:0;top:0;width:${r.width}px;height:${r.height}px;margin:0;clip-path:none;z-index:4;transition:none` },
				{ of: hd, into: home, css: `position:fixed;left:${t.left}px;top:${t.top}px;width:${t.width}px;height:${t.height}px;z-index:8;grid-area:auto;transition:none` },
			];
		});
		const pending = () => melt.waiting();
		function cross(write: () => void) {
			fading = true;
			block?.classList.add('dipping');
			mtn.classList.add('dipping');
			melt.run(write, () => {
				fading = false;
				block?.classList.remove('dipping');
				mtn.classList.remove('dipping');
				if (!held) melt.drop();
				kick();
			}, true);
		}
		function uncross() {
			fading = false;
			block?.classList.remove('dipping');
			mtn.classList.remove('dipping');
		}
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
			const r = !held && !pending() && following();
			roam = r;
			// nobody has chosen a look: the sun or the moon is where it is over india right now. handed
			// back (or after the window changed shape) it glides there, the short way round
			let gliding = false;
			if (roam) {
				const d = ((sky_now() - p + 1.5) % 1) - 0.5;
				gliding = !still && settled && Math.abs(d) > 0.0015;
				p = gliding ? (p + d * (1 - Math.exp(-Math.min(50, now - was_at) / 160)) + 1) % 1 : sky_now();
				settled = true;
			}
			// left behind by a finger that crossed the hub: it glides round to it
			let coming = false;
			if (held && typeof held.by === 'number' && aim != null) {
				coming = !go(still ? 360 : 0.24 * Math.min(34, now - was_at));
				p = wheel_phase(held.w, arc);
			}
			was_at = now;
			if (k !== k_to) {
				const t = still ? 1 : Math.min(1, (now - k_at) / (k_to > k_from ? 420 : 1000));
				k = t >= 1 ? k_to : k_from + (k_to - k_from) * (1 - Math.pow(1 - t, 3));
			}
			draw();
			if (held && p !== said) say();
			// theme-chip: a kept in-between look is the reader's own, so the mountain takes it at rest too
			if (fading) {
				// the page is in the middle of a fade: it is left alone, only the sun moves
			} else if (k > 0 || kept() != null || snap != null) theme();
			else if (themed) untheme();
			// a sun kept still needs no frames until something moves it
			if (gliding || k !== k_to || coming) kick();
		}

		// each body is its own layer, slid with a css transform from where the server painted it: the
		// compositor moves it, and its painted filter is never drawn again
		const slide = (el: SVGSVGElement, x: number, y: number) =>
			(el.style.transform = `translate(${((x - s0.x) * s).toFixed(1)}px, ${((y - s0.y) * s).toFixed(1)}px)`);
		let n_was = '';

		// on a narrow screen no line hides the body that is down: it fades, and the one that takes
		// over fades in. at a foot the body that leads is whole, held or let go, so nothing pops
		const show = (o_sun: number, o_moon: number) => {
			sunS.style.display = moonS.style.display = '';
			sunS.style.opacity = o_sun.toFixed(2);
			moonS.style.opacity = o_moon.toFixed(2);
		};
		const unit = (v: number) => Math.min(1, Math.max(0, v));

		function night() {
			const n = (snap != null ? (snap === 3 ? 1 : 0) : sky(p, arc).night).toFixed(3);
			if (n !== n_was) block?.style.setProperty('--n', (n_was = n));
		}

		const deep = (x: number, y: number) =>
			[[-9, -9], [9, -9], [0, -14], [-13, 4], [13, 4]].every(([a, c]) => pen.isPointInPath(hill, x + a, y + c));

		function draw() {
			const b = sky(p, arc);
			const led = held && held.by !== 'chip' ? held : null;
			let at: { x: number; y: number } = b;
			if (narrow.matches) {
				day = b.day;
				both = false;
				if (led) {
					const sp = on_circle(led.w, arc);
					const mp = on_circle(led.w + 180, arc);
					slide(sunS, sp.x, sp.y);
					slide(moonS, mp.x, mp.y);
					const sun_led = led.hand === 'sun';
					at = sun_led ? sp : mp;
					const other = sun_led ? mp : sp;
					const o_other = unit((FOOT - other.y) / 30);
					// the one in the hand stays till the other is up, so there is always one to see
					const o_at = Math.max(1 - o_other, unit(1.15 - (at.y - FOOT) / 60));
					show(sun_led ? o_at : o_other, sun_led ? o_other : o_at);
				} else {
					slide(day ? sunS : moonS, b.x, b.y);
					// well behind the rock it is out of sight: the painting fades out toward its foot, and
					// the sun would show through it
					const o = deep(b.x, b.y) ? 0 : 1;
					show(day ? o : 0, day ? 0 : o);
				}
			} else if (led) {
				// both bodies out on the wheel, half a turn apart. the sky is cut off at the horizon
				// while held, so the one under it is hidden
				if (!both) {
					both = true;
					sunS.style.display = '';
					moonS.style.display = '';
				}
				const sp = on_circle(led.w, arc);
				const mp = on_circle(led.w + 180, arc);
				slide(sunS, sp.x, sp.y);
				slide(moonS, mp.x, mp.y);
				at = led.hand === 'sun' ? sp : mp;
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
			// (in the hand on a phone it changes with the page's look, see `snap`)
			if (snap == null && !fading) night();
			const hid = !led && !narrow.matches && pen.isPointInPath(hill, b.x, b.y);
			if (hid !== behind) grip.classList.toggle('behind', (behind = hid));
		}

		function theme() {
			// theme-chip: only when the look has moved (at rest it does not, so it is painted once)
			if (snap != null && !fading && typeof held?.by === 'number' && near() !== snap) {
				const to = near();
				return cross(() => {
					snap = to;
					k = k_from = k_to = 1;
					theme();
				});
			}
			const at = [k, snap, k ? (ext ?? (snap != null ? 0 : p)) : 0, kept(), document.documentElement.getAttribute('data-pref-theme')].join();
			if (at === rested) return;
			rested = at;
			const L = look(own_look(), ext != null ? between_of(ext) : snap != null && snap >= 0 ? hold_hour(ORDER[snap]) : hour_at(p), k);
			night();
			// sun-ios: the page is only written when its look has changed (much of the day is one look,
			// and safari restyles the whole page for every token written)
			const pv = L.vars.join() + L.dark;
			if (pv !== painted) paint(L), (painted = pv);
			if (ext != null) {
				document.documentElement.classList.add('theme-move');
				document.documentElement.style.setProperty('--theme-x', ext_mark.toFixed(3));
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
			still_box.style.display = own.style.display;
			still_box.style.opacity = own.style.opacity;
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
			painted = undefined;
			for (const n of BODY_KEYS) svg.style.removeProperty(n);
			veil.style.removeProperty('--m-dusk');
			veil.style.removeProperty('--veil');
			themed = false;
			rest_art();
		}

		// sun-ios: at rest, the copy of the reader's own hour (once drawn) stands in for their own
		// painting, which stays out of the page. it is the same picture, and putting the painting back
		// (as on letting go of the sun) had safari draw all of its filters again, a long stall
		function rest_art() {
			const oh = hour_of(document.documentElement.getAttribute('data-pref-theme'), dark_mq.matches);
			const swap = ready(oh);
			for (const [h, el] of copies) el.style.opacity = swap && h === oh ? '1' : '';
			own.style.opacity = '';
			own.style.display = still_box.style.display = swap ? 'none' : '';
			still_box.style.opacity = '';
		}

		// a hand near the sun: make every hour's copy now, so none is first drawn mid-drag (until it is,
		// the reader's own painting has to stay in the page, and be restyled every frame)
		function wake_twin() {
			for (const h of HOURS) make(h);
		}

		// the body the sky shows at phase p: the sun by day, the moon by night
		const lead = (): Hand => (sky(p, arc).day ? 'sun' : 'moon');

		function hold(by: number | 'key' | 'chip', hand: Hand = lead(), off = 0) {
			wake_twin();
			// taken again before the last let go was drawn: that one is kept first
			if (!held && pending()) melt.flush(), uncross();
			const was = held;
			held = { by, hand, off, w: was && typeof by === 'number' ? was.w : wheel_at(p, arc) };
			if (was) return;
			// while the page follows the sun its colours change every frame, and directly: an eased
			// colour on a link or a line of the map would only lag behind, restarting every frame
			document.documentElement.classList.add('sun-led');
			// take the reader's own painting out now, in the same style pass as the classes above, so the
			// grab does not restyle its strokes once more (the copy of their own hour stands in)
			rested = undefined;
			theme();
			// only a hand on the sun lifts it over the paint and the words, with the arc it rides. led
			// by the chip it travels as it always does, behind the mountain
			if (by !== 'chip') {
				mtn.classList.add('held');
				block?.classList.add('sun-held');
				grip.classList.add('held');
			}
			k_from = k;
			k_to = 1;
			k_at = performance.now();
			if (typeof by === 'number' && stepped()) {
				// the page as it is now, until the sun comes to another hour
				k = k_from = 0;
				k_to = 0;
				snap = Math.round(own_pos()) % 4;
				rested = undefined;
				// in the next frame: making the copies would hold up the grab
				requestAnimationFrame(() => held && melt.arm());
			}
			kick();
		}

		function release() {
			if (!held) return;
			const by = held.by;
			const step = snap != null;
			held = null;
			box = null;
			document.documentElement.classList.remove('sun-led');
			mtn.classList.remove('held');
			block?.classList.remove('sun-held');
			grip.classList.remove('held');
			// theme-chip: the page stays at the time the sun was let go, and that look is kept (the chip
			// keeps its own). it is the reader's look now, so there is nothing to ease back to.
			const keep_it = () => {
				const pos = pos_at(p);
				if (by !== 'chip') {
					// where the page goes hour by hour, the hour is what is kept
					choose(step ? Math.round(pos) % 4 : pos);
					keep_phase(p);
				}
				snap = null;
				k = k_from = k_to = 0;
				// let go where the words could not be read: the page eases on to the nearer look
				if (by !== 'chip' && !step && !still && readable(pos) !== pos) (k = k_from = 1), (k_at = performance.now());
				rested = undefined;
				painted = undefined;
			};
			const off = Math.abs(own_pos() - Math.round(own_pos())) > 1e-3;
			if (step && (snap !== near() || (!k && off))) {
				// `frame` leaves the look alone until this has been drawn
				cross(() => {
					keep_it();
					draw();
					if (kept() != null) theme();
					else untheme();
				});
			} else {
				// came back to the hour the page still shows: the change on its way is dropped
				if (pending()) melt.cancel(), uncross();
				else if (!fading) melt.drop();
				keep_it();
			}
			kick();
		}

		const angle = (e: PointerEvent) =>
			angle_of((e.clientX - box!.left - ox) / s, (e.clientY - box!.top - oy) / s, arc);

		// turn the wheel toward the pointer, never much faster than the pointer itself moves. near the
		// hub a hair of movement is half a turn, so the angle alone would fling the sun across the sky
		let px = 0;
		let py = 0;
		let way = 0;
		let aim: number | null = null;
		let was_at = 0;
		function turn(e: PointerEvent) {
			const moved = Math.hypot(e.clientX - px, e.clientY - py);
			px = e.clientX;
			py = e.clientY;
			const a = arc ?? ARC;
			const far = Math.hypot((px - box!.left - ox) / s - a.cx, (py - box!.top - oy) / s - a.cy);
			if (far < a.r * 0.3) return;
			aim = angle(e) + held!.off - (held!.hand === 'sun' ? 0 : 180);
			go(((moved * 2) / (a.r * s)) * (180 / Math.PI));
		}
		/** turn toward where the pointer is, by at most `most` degrees. is it there? */
		function go(most: number) {
			if (aim == null) return true;
			let d = ((((aim - held!.w) % 360) + 540) % 360) - 180;
			// about opposite, either way round is as near: keep going the way it was
			if (Math.abs(d) > 140 && way && Math.sign(d) !== way) d += 360 * way;
			const step = Math.max(-most, Math.min(most, d));
			if (step) way = Math.sign(step);
			held!.w += step;
			return step === d;
		}

		let said = p;
		function say() {
			said = p;
			grip.setAttribute('aria-valuenow', String(Math.round(p * 100)));
			grip.setAttribute('aria-valuetext', clock(p));
		}

		const ac = new AbortController();
		const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void) =>
			grip.addEventListener(t, f, { signal: ac.signal });

		addEventListener('india', () => following() && kick(), { signal: ac.signal });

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
				const { mark, run } = (e as CustomEvent<{ mark: number | null; run?: Run }>).detail;
				if (pos == null) {
					ext = null;
					going = null;
					if (held?.by === 'chip') {
						release();
						// a place the sun was once let go at is not where the chip has just put it
						if (!following()) keep_phase(p);
					}
					rested = undefined;
					painted = undefined;
					return kick();
				}
				// the sun paints the page for the chip, so the page is written once a frame
				e.preventDefault();
				ext = pos;
				ext_mark = mark ?? pos;
				if (run) {
					// a tap: straight from where it is to where it belongs, the short way round
					if (going?.run !== run) {
						const end = run.auto ? sky_now() : phase_of(run.to, set);
						going = { run, from: p, d: ((end - p + 1.5) % 1) - 0.5 };
					}
					p = (going.from + going.d * run.e + 1) % 1;
				} else {
					going = null;
					p = phase_of(pos, set);
				}
				if (!held) hold('chip');
				// the chip turns the wheel by the clock; the grip follows whichever body is up
				held!.w = wheel_at(p, arc);
				held!.hand = lead();
				k = k_from = k_to = 1;
				kick();
			},
			{ signal: ac.signal },
		);

		// sun-ios: the reader's own hour changes (a theme chosen, the device turning dark): at rest,
		// the copy that stands in for their painting changes with it
		const mo = new MutationObserver(() => {
			rested = painted = undefined;
			if (!themed) rest_art();
			kick();
		});
		mo.observe(document.documentElement, { attributeFilter: ['data-pref-theme', 'data-pref-hour'] });
		dark_mq.addEventListener('change', () => (mo.takeRecords(), (rested = painted = undefined), !themed && rest_art(), kick()), {
			signal: ac.signal,
		});

		// sun-ios: on a touch screen the hand is only known to be near the sun when it is already
		// down on it, so the copies are made a little after the page settles, one at a time, the
		// reader's own hour first
		const idle = window.setTimeout(() => {
			const oh = hour_of(document.documentElement.getAttribute('data-pref-theme'), dark_mq.matches);
			for (const h of [oh, ...HOURS]) make(h);
		}, 600);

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
			px = e.clientX;
			py = e.clientY;
			way = 0;
			aim = null;
			hold(e.pointerId, hand, w + (hand === 'sun' ? 0 : 180) - angle(e));
		});
		on('pointermove', (e) => {
			if (!held || held.by !== e.pointerId) return;
			// the held body is under the pointer; the sun is that, or half a turn from it
			turn(e);
			p = wheel_phase(held.w, arc);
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
			kick();
		});
		on('blur', () => held?.by === 'key' && release());

		say();
		grip.hidden = false;
		mtn.classList.add('awake');
		kick();
		return () => {
			melt.flush();
			block?.classList.remove('dipping');
			mtn.classList.remove('dipping');
			ac.abort();
			mo.disconnect();
			clearTimeout(idle);
			document.documentElement.classList.remove('sun-led');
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
		<div class="stills" aria-hidden="true">{@html still_art}</div>
		{#each HOURS as h (h)}
			<canvas class="copy" data-hour={h} aria-hidden="true" width="0" height="0"></canvas>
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
		container-type: size;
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
			--oil-sun: rgb(98 96 90);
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
		--oil-sun: rgb(98 96 90);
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
	/* let go, the one that is down fades out as the other fades in */
	@media (max-width: 1100px) and (prefers-reduced-motion: no-preference) {
		.mtn:not(:global(.held)) .horizon svg {
			transition: opacity 0.25s ease;
		}
	}
	.horizon svg {
		inset: 200vh 200vw 0 200vw;
		width: calc(100% - 400vw);
		height: calc(100% - 200vh);
		will-change: transform;
	}
	@media (min-width: 1101px) {
		.mtn:global(.held) .horizon {
			overflow: hidden;
		}
	}
	/* while the page fades to another hour (see `snap`), the sun and the path stay over the copy that fades */
	.mtn:global(.dipping) .sky,
	.mtn:global(.dipping) .orbit {
		z-index: 5;
	}
	/* a kept look puts the sun at its own time of day, which only the island knows: until it wakes,
	   the server's sun (mid-morning) is not shown */
	:global(:root:is([data-pref-hour], [data-pref-theme]:not([data-pref-theme='auto']))) .mtn:not(:global(.awake)) .sky {
		opacity: 0;
	}
	/* once the island knows where it is, the sun (or the moon) comes up gently, not all at once */
	@media (prefers-reduced-motion: no-preference) {
		.mtn:global(.awake) .sky {
			animation: sky-in 0.9s ease-out 0.08s backwards;
		}
	}
	@keyframes sky-in {
		from {
			opacity: 0;
		}
	}
	/* while the page follows the sun its colours change every frame (see hold) */
	:global(:root.sun-led *:not(.mtn, .mtn *)) {
		transition: none !important;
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
	canvas.copy {
		position: absolute;
		right: 0;
		bottom: 0;
		/* the painting's scale (min(w / 400, h / 300), what the island measures as --ps) worked out by
		   css from the box itself, so the copy is the right size from the first paint and never moves
		   when the island wakes */
		width: min(160cqw, 213.333cqh);
		height: min(75cqw, 100cqh);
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
		/* sun-ios: a long press on the sun is a drag, not a text selection or a callout */
		-webkit-user-select: none;
		user-select: none;
		-webkit-touch-callout: none;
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
	.stills {
		display: none;
	}
	@media (max-width: 1100px) {
		.paint {
			display: none;
		}
		.stills {
			display: block;
		}
	}
	/* the painting's box: 640 by 300, pinned to the bottom right */
	.stills :global(.still) {
		display: none;
		position: absolute;
		right: 0;
		bottom: 0;
		height: 100%;
		aspect-ratio: 640 / 300;
	}
	.stills :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
	}
	/* it comes up gently once it is here */
	@media (prefers-reduced-motion: no-preference) {
		:global(:root.js) .stills :global(img) {
			opacity: 0;
			transition: opacity 0.45s ease;
		}
		:global(:root.js) .stills :global(img.in) {
			opacity: 1;
		}
	}
	:global(:root:is([data-pref-theme='light'], [data-pref-theme='auto'], :not([data-pref-theme]))) .stills :global(.light),
	:global(:root[data-pref-theme='sunrise']) .stills :global(.sunrise),
	:global(:root[data-pref-theme='sunset']) .stills :global(.sunset),
	:global(:root[data-pref-theme='dark']) .stills :global(.dark) {
		display: block;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:is([data-pref-theme='auto'], :not([data-pref-theme]))) .stills :global(.light) {
			display: none;
		}
		:global(:root:is([data-pref-theme='auto'], :not([data-pref-theme]))) .stills :global(.dark) {
			display: block;
		}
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
	@media (max-width: 1100px) {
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
	@media (max-width: 1100px) {
		/* the bodies fade at the hilltops instead (see draw) */
		.horizon svg {
			transition: opacity 0.18s ease;
		}
		.mtn:global(.held) .horizon {
			overflow: visible;
		}
	}
	/* a tablet has the room for a bigger mountain over the name */
	@media (min-width: 761px) and (max-width: 1100px) {
		.mtn,
		.hand {
			height: 340px;
		}
	}
</style>
