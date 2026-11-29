// the reader's look, kept as one number along the day (see `between_of` in $lib/home/dusk.ts):
// 0 sunrise, 1 day, 2 sunset, 3 night. a whole number is one of the site's themes and lives where
// it always has, on <html data-pref-theme> (css does the rest). a number between two hours is kept
// too, in localStorage and a cookie as `hour`, and painted onto <html> as inline tokens before the
// first paint by `prepaint()` below. the theme chip and the home page's sun both write it here.

import { script } from 'ogygia';
import { between_of, hold, hour_of, look, PAGE_TABLE, THEME_KEYS, type Between } from '$lib/home/dusk.ts';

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

/** is the page following the device? */
export const following = () => (root().getAttribute('data-pref-theme') ?? 'auto') === 'auto' && kept() == null;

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
const EXTRA = ['--glow-blend', '--theme-x'];

/** write a look onto <html> */
export function paint(L: ReturnType<typeof look>) {
	const r = root();
	for (const [n, v] of L.vars) r.style.setProperty(n, v);
	r.style.colorScheme = L.dark ? 'dark' : 'light';
	// the low light along the bottom of the window: it darkens a light page, lights a dark one
	r.style.setProperty('--glow-blend', L.dark ? 'screen' : 'multiply');
	r.classList.add('glow');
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
const mark_at = (x: number) => (x > 3.5 ? x - 4 : x).toFixed(3);

/**
 * a look shown for a moment (the chip being dragged): painted, not kept. it can be asked for many
 * times a frame (every pointer move); the page is written once, in the next frame. on the home page
 * the sun takes the look over (it paints the mountain with it, and the page in the same frame).
 */
let want: number | null = null;
let raf = 0;
export function preview(pos: number) {
	want = pos;
	if (!tell(pos) || raf) return;
	raf = requestAnimationFrame(() => {
		raf = 0;
		if (want == null) return;
		root().classList.add('theme-move');
		paint(look(own(), between_of(want), 1));
		root().style.setProperty('--theme-x', want.toFixed(3));
	});
}

/** tell the page (the home page's sun) where the look is: a pos while it moves, null once settled.
 *  false: something there (the sun) has taken it over and will paint it */
export const tell = (pos: number | null) =>
	dispatchEvent(new CustomEvent('daylight', { detail: { pos }, cancelable: pos != null }));

/** keep a look: a stop (a whole number) is that theme; anything else is kept as it is */
export function choose(pos: number) {
	pos = ((pos % 4) + 4) % 4;
	const whole = Math.abs(pos - Math.round(pos)) < 1e-3;
	const r = root();
	const theme = STOPS[Math.round(pos) % 4];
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

/** follow the device again: forget the choice */
export function follow_device() {
	keep('theme', null);
	keep('hour', null);
	const r = root();
	r.setAttribute('data-pref-theme', 'auto');
	r.removeAttribute('data-pref-hour');
	settle();
	tell(null);
}

/**
 * the pre-paint script: if a look between two hours is kept, paint its tokens onto <html> before
 * anything shows. the same sums as `between_of` and `look` (at the reader's own look), written
 * small, with the tones handed in as numbers.
 */
export const prepaint = () =>
	script(
		(T: { n: string; ink: boolean; c: number[][] }[]) => {
			try {
				var x = parseFloat(localStorage.getItem('og-pref-hour') || '');
				if (!(x > 0 && x < 4 && x % 1)) return;
				var r = document.documentElement;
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
	);
