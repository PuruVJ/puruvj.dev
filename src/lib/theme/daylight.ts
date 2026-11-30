// the reader's look, kept as one number along the day (see `between_of` in #lib/home/dusk.ts):
// 0 sunrise, 1 day, 2 sunset, 3 night. a whole number is one of the site's themes and lives where
// it always has, on <html data-pref-theme> (css does the rest). a number between two hours is kept
// too, in localStorage and a cookie as `hour`, and painted onto <html> as inline tokens before the
// first paint by `prepaint()` below. the theme chip and the home page's sun both write it here.

import { script } from 'ogygia';
import { between_of, hold, hour_of, look, PAGE_TABLE, THEME_KEYS, type Between } from '#lib/home/dusk.ts';

/** the themes at pos 0..3 */
export const STOPS = ['sunrise', 'light', 'sunset', 'dark'] as const;
export type Stop = (typeof STOPS)[number];

const YEAR = 60 * 60 * 24 * 365;
const cookie = (n: string, v: string | null) => {
	document.cookie = v == null ? `${n}=; path=/; max-age=0` : `${n}=${v}; path=/; max-age=${YEAR}; samesite=lax`;
};
const keep = (n: string, v: string | null) => {
	try {
		if (v == null) localStorage.removeItem(`og-pref-${n}`);
		else localStorage.setItem(`og-pref-${n}`, v);
	} catch {}
	cookie(n, v);
};

const root = () => document.documentElement;
const dark_mq = () => matchMedia('(prefers-color-scheme: dark)');

/** the in-between look the reader chose, or null when they are on a theme (or the device's) */
export function kept(): number | null {
	const v = parseFloat(root().getAttribute('data-pref-hour') ?? '');
	return v > 0 && v < 4 && v % 1 ? v : null;
}

/** has the reader chosen nothing? then the light or dark is their device's and the hour is india's.
 *  the look shown is still on data-pref-theme and data-pref-hour, like a chosen one, so all of the
 *  css and the mountain know it; only `data-follow` says nobody chose it. */
export const following = () => root().hasAttribute('data-follow');

/** india right now (see `prepaint`): `v`, how far through the day or the night it is, and the look it
 *  gives a light or a dark device */
export type India = { day: boolean; v: number; pos: number };
export const india = (): India =>
	(globalThis as unknown as { india_sky: (t: number, dark: boolean) => India }).india_sky(
		// ?at=2026-11-29T18:00+05:30 shows the site at another time, to look at any hour of it
		Date.parse(new URLSearchParams(location.search).get('at') ?? '') || Date.now(),
		dark_mq().matches,
	);

/** put india's hour on the page, if nobody has chosen one and no one is moving the look right now */
export function follow() {
	const r = root();
	if (!following() || r.matches('.theme-move, .theme-drag, .sun-led, .theme-fade')) return;
	put_hour();
}
function put_hour() {
	const r = root();
	const { pos } = india();
	const theme = STOPS[Math.round(pos) % 4];
	const hour = Math.abs(pos - Math.round(pos)) < 2e-3 ? null : pos.toFixed(3);
	if (r.getAttribute('data-pref-theme') === theme && r.getAttribute('data-pref-hour') === hour) return;
	r.setAttribute('data-pref-theme', theme);
	if (hour) r.setAttribute('data-pref-hour', hour);
	else r.removeAttribute('data-pref-hour');
	settle();
	tell(null);
}

/** between a light and a dark hour there is a stretch where grey words on grey paper cannot be read.
 *  it is fine to pass through, but a look is never left there: it goes on to the nearer good one */
export function readable(pos: number) {
	for (const [a, b] of MURK) if (pos > a && pos < b) return pos - a < b - pos ? a : b;
	return pos;
}
const MURK = [
	[1.15, 1.72],
	[3.3, 3.82],
];

/** the reader's own look as a pos: what they chose, or what the device's light or dark is */
export function own_pos(): number {
	const x = kept();
	if (x != null) return x;
	const i = STOPS.indexOf(root().getAttribute('data-pref-theme') as Stop);
	return i >= 0 ? i : dark_mq().matches ? 3 : 1;
}

/** the reader's own look, for look() */
export function own(): Between {
	const x = kept();
	return x != null ? between_of(x) : hold(hour_of(root().getAttribute('data-pref-theme'), dark_mq().matches));
}

/** the extras a painted look sets, besides the tokens */
const EXTRA = ['--glow-blend', '--glow-c', '--glow-o', '--theme-x'];

/** write a look onto <html> */
export function paint(L: ReturnType<typeof look>) {
	const r = root();
	for (const [n, v] of L.vars) {
		r.style.setProperty(n, v);
		if (n === '--glow') glow(r, L.glow, v);
	}
	r.style.colorScheme = L.dark ? 'dark' : 'light';
	// the low light toward the foot of the page: it darkens a light page, lights a dark one
	r.style.setProperty('--glow-blend', L.dark ? 'screen' : 'multiply');
	r.classList.add('glow');
}

/** the low light as a hue (dawn's or dusk's, see `look`) and a strength, the fade.
 *  see body::before in app.css */
function glow(r: HTMLElement, hue: string, v: string) {
	const m = v.match(/[\d.]+/g)!.map(Number);
	r.style.setProperty('--glow-c', hue);
	r.style.setProperty('--glow-o', ((m[3] ?? 1) / 0.16).toFixed(3));
}

/** take every painted token off <html>, so the css theme shows */
function clear() {
	const r = root();
	for (const n of THEME_KEYS) r.style.removeProperty(n);
	for (const n of EXTRA) r.style.removeProperty(n);
	r.style.colorScheme = '';
	r.classList.remove('glow');
}

/** back to the reader's own look: their in-between look painted, or the css theme bare */
export function settle() {
	want = null;
	root().classList.remove('theme-move');
	const x = kept();
	if (x == null) return clear();
	const h = between_of(x);
	paint(look(h, h, 0));
	root().style.setProperty('--theme-x', mark_at(x));
}

/** where the chip marks a kept look. between night and sunrise it is past the moon, then, nearer the
 *  morning, before the sunrise: the day wraps round and the chip's row does not */
export const mark_at = (x: number) => (x > 3.5 ? x - 4 : x).toFixed(3);

/**
 * a look shown for a moment (the chip being dragged): painted, not kept. it can be asked for many
 * times a frame (every pointer move); the page is written once, in the next frame. on the home page
 * the sun takes the look over (it paints the mountain with it, and the page in the same frame).
 */
let want: number | null = null;
let want_mark = 0;
/** a run of the chip's to a look: `e` (0..1) of the way there. the home page's sun goes from where it is
 *  to where it belongs by the shortest way; `auto` is where it really is over india */
export type Run = { e: number; to: number; auto: boolean };
let raf = 0;
export function preview(pos: number, mark = pos, run?: Run) {
	want = pos;
	want_mark = mark;
	if (!tell(pos, mark, run) || raf) return;
	raf = requestAnimationFrame(() => {
		raf = 0;
		if (want == null) return;
		root().classList.add('theme-move');
		paint(look(own(), between_of(want), 1));
		root().style.setProperty('--theme-x', want_mark.toFixed(3));
	});
}

/** tell the page (the home page's sun) where the look is: a pos while it moves, null once settled.
 *  false: something there (the sun) has taken it over and will paint it */
export const tell = (pos: number | null, mark = pos, run?: Run) =>
	dispatchEvent(new CustomEvent('daylight', { detail: { pos, mark, run }, cancelable: pos != null }));

/** keep a look: a stop (a whole number) is that theme; anything else is kept as it is */
export function choose(pos: number) {
	pos = readable(((pos % 4) + 4) % 4);
	const whole = Math.abs(pos - Math.round(pos)) < 1e-3;
	const r = root();
	const theme = STOPS[Math.round(pos) % 4];
	r.removeAttribute('data-follow');
	keep('theme', theme);
	r.setAttribute('data-pref-theme', theme);
	if (whole) {
		keep('hour', null);
		r.removeAttribute('data-pref-hour');
	} else {
		const v = pos.toFixed(3);
		keep('hour', v);
		r.setAttribute('data-pref-hour', v);
	}
	settle();
	tell(null);
}

/** follow the device's light or dark, and india's hour, again: forget the choice */
export function follow_device() {
	keep('theme', null);
	keep('hour', null);
	const r = root();
	r.setAttribute('data-pref-theme', 'auto');
	r.setAttribute('data-follow', '');
	put_hour();
}

/**
 * the pre-paint script: if a look between two hours is kept, paint its tokens onto <html> before
 * anything shows. the same sums as `between_of` and `look` (at the reader's own look), written
 * small, with the tones handed in as numbers.
 */
export const prepaint = () =>
	script(
		(T: { n: string; ink: boolean; c: number[][] }[], MURK: number[][], STOPS: readonly string[]) => {
			// india's sky at a time: the sun's rise and set over jaipur that day (a
			// plain almanac sum, good to a few minutes), and the look it gives. a light page has its
			// sunrise and then the day; a dark one its sunset and then the night. neither ever crosses
			// to the other, so the words are readable at every minute.
			var india = ((window as any).india_sky = function (now: number, dark: boolean) {
				var R = Math.PI / 180;
				var DAY = 864e5;
				var LAT = 26.91;
				var LON = 75.79;
				var sun = function (d: number) {
					// d: a day since 1970. its rise and set, in ms
					var B = ((360 / 365.24) * ((d % 365.2422) - 80)) * R;
					var eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
					var dec = 23.44 * R * Math.sin(B);
					var cos = (Math.sin(-0.833 * R) - Math.sin(LAT * R) * Math.sin(dec)) / (Math.cos(LAT * R) * Math.cos(dec));
					var half = (Math.acos(cos) / R) * 4;
					var noon = 720 - 4 * LON - eot;
					return [d * DAY + (noon - half) * 6e4, d * DAY + (noon + half) * 6e4];
				};
				// the day in india (5:30 ahead)
				var d = Math.floor((now + 198e5) / DAY);
				var a = sun(d);
				var day = now >= a[0] && now < a[1];
				var v = day
					? (now - a[0]) / (a[1] - a[0])
					: now < a[0]
						? (now - sun(d - 1)[1]) / (a[0] - sun(d - 1)[1])
						: (now - a[1]) / (sun(d + 1)[0] - a[1]);
				// minutes since the sun rose (on a light page) or set (on a dark one)
				var m = (now - a[dark ? 1 : 0]) / 6e4;
				var off = m <= -60 ? 1 : m < 0 ? -m / 60 : m < 40 ? 0 : m < 180 ? (m - 40) / 140 : 1;
				return { day: day, v: v, pos: (dark ? 2 : 0) + off };
			});
			try {
				var r = document.documentElement;
				var x = parseFloat(localStorage.getItem('og-pref-hour') || '');
				if (!(x > 0 && x < 4 && x % 1)) {
					if ((r.getAttribute('data-pref-theme') || 'auto') !== 'auto') return;
					var at = Date.parse(new URLSearchParams(location.search).get('at') || '') || Date.now();
					x = india(at, matchMedia('(prefers-color-scheme: dark)').matches).pos;
					r.setAttribute('data-follow', '');
					r.setAttribute('data-pref-theme', STOPS[Math.round(x) % 4]);
					if (Math.abs(x - Math.round(x)) < 2e-3) return;
				}
				MURK.forEach(function (g) {
					if (x > g[0] && x < g[1]) x = x - g[0] < g[1] - x ? g[0] : g[1];
				});
				var i = Math.floor(x);
				var s = x - i;
				var j = (i + 1) % 4;
				var cl = function (v: number) {
					return v < 0 ? 0 : v > 1 ? 1 : v;
				};
				var sm = function (v: number) {
					v = cl(v);
					return v * v * (3 - 2 * v);
				};
				var t, ink;
				if (i % 2) {
					var y = 2 * s - 1;
					t = 0.5 + 0.5 * Math.sign(y) * (1 - Math.pow(1 - Math.abs(y), 3));
					ink = t > 0.5 ? 1 : 0;
				} else ink = t = sm(s);
				var lum = 0;
				for (var k = 0; k < T.length; k++) {
					var a = T[k].c[i];
					var b = T[k].c[j];
					var u = T[k].ink ? ink : t;
					var m = a.map(function (v, q) {
						return v + (b[q] - v) * u;
					});
					var rgb = (m[0] | 0) + ' ' + (m[1] | 0) + ' ' + (m[2] | 0);
					r.style.setProperty(T[k].n, 'rgb(' + rgb + (m[3] < 1 ? ' / ' + m[3].toFixed(3) : '') + ')');
					if (T[k].n == '--glow') {
						r.style.setProperty('--glow-c', i == 0 || j == 0 ? '#f0965a' : '#d64830');
						r.style.setProperty('--glow-o', (m[3] / 0.16).toFixed(3));
					}
					if (T[k].n == '--paper') lum = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
				}
				var dark = lum < 0.48;
				r.style.colorScheme = dark ? 'dark' : 'light';
				r.style.setProperty('--glow-blend', dark ? 'screen' : 'multiply');
				r.style.setProperty('--theme-x', (x > 3.5 ? x - 4 : x).toFixed(3));
				r.classList.add('glow');
				r.setAttribute('data-pref-hour', x.toFixed(3));
			} catch {}
		},
		PAGE_TABLE,
		MURK,
		STOPS,
	);
