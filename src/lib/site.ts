import { preference, script } from 'ogygia';

export const SITE = 'https://puruvj.dev';
/** the way to reach me: a dm on x */
export const DM = 'https://x.com/puruvjdev';

export const ELSEWHERE = [
	{ name: 'github', href: 'https://github.com/puruvj' },
	{ name: 'x', href: 'https://x.com/puruvjdev' },
	{ name: 'bluesky', href: 'https://bsky.app/profile/puruvj.dev' },
	{ name: 'dev.to', href: 'https://dev.to/puruvj' },
	{ name: 'rss', href: '/rss.xml' },
];

export const NAV = [
	{ name: 'writing', href: '/writing' },
	{ name: 'work', href: '/work' },
	{ name: 'talks', href: '/speaking' },
	{ name: 'life', href: '/life' },
];

/** follow the system, light, dark, or one of the two hours: sunrise (a light theme) and sunset (a
 *  dark one). lives on <html data-pref-theme>, set before paint. */
export const theme = preference({
	name: 'theme',
	values: ['auto', 'light', 'dark', 'sunrise', 'sunset'],
	default: 'auto',
});

/** marks the page as scripted before paint, so css can hold back things js will reveal */
export const js_flag = () =>
	script(() => {
		const root = document.documentElement;
		root.classList.add('js');
		// the first page of a visit gets the settle-in; every later page shows at once. the router
		// swaps pages without a fresh load, so this script runs once: mark the visit seen as soon as
		// the settle-in has played, or every swap would replay it from blank (a dark flash, as the
		// grid's ink shows through the fading blocks)
		try {
			if (sessionStorage.getItem('seen')) root.classList.add('seen');
			else sessionStorage.setItem('seen', '1');
		} catch {}
		setTimeout(() => root.classList.add('seen'), 1500);
		addEventListener('click', () => root.classList.add('seen'), { capture: true, once: true });
		// on back, the browser would scroll the page being left before the router has swapped it. the router
		// puts the scroll back by itself; a reload is still the browser's (until ogygia does this)
		addEventListener('pageshow', () => (history.scrollRestoration = 'manual'));
		addEventListener('pagehide', () => (history.scrollRestoration = 'auto'));
		// the clay is shot twice, by day and by night: once the page has settled, the other one is fetched too,
		// last in line, so a change of look never waits for it
		const kept = new Map<string, HTMLImageElement>();
		const other = () => {
			const net = (navigator as any).connection;
			if (net?.saveData) return;
			// the hindi on /life: loaded ahead, so arriving there from here shows it with the page
			document.fonts.load('1em "Hindi Words"', '\u091c').catch(() => {});
			for (const el of document.querySelectorAll('.clay')) {
				const st = getComputedStyle(el);
				for (const k of ['--day', '--night']) {
					const url = /url\(["']?([^"')]+)/.exec(st.getPropertyValue(k))?.[1];
					if (!url || kept.has(url)) continue;
					const img = new Image();
					img.fetchPriority = 'low';
					img.src = new URL(url, document.baseURI).href;
					kept.set(url, img);
					img.decode().catch(() => {});
				}
			}
		};
		// and at once, when a way to /life is pointed at or touched before that
		const hindi = (e: Event) => {
			if (!(e.target as Element).closest?.('a[href^="/life"]')) return;
			document.fonts.load('1em "Hindi Words"', '\u091c').catch(() => {});
		};
		for (const k of ['pointerover', 'touchstart', 'focusin']) addEventListener(k, hindi, { passive: true, capture: true });
		let wait = 0;
		const later = () => {
			clearTimeout(wait);
			wait = window.setTimeout(() => ((window as any).requestIdleCallback ?? setTimeout)(other), 1200);
		};
		addEventListener('load', () => {
			later();
			// the router swaps pages in place
			new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
		});
	});

/** 2026-06-05 -> 2026.06 */
export const ym = (d: string) => d.slice(0, 7).replace('-', '.');
/** 2026-06-05 -> 06.05 */
export const md = (d: string) => d.slice(5, 10).replace('-', '.');
export const low = (s: string) => s.toLowerCase();

