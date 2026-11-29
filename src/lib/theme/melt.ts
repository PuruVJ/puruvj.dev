// one look melts into the next with nothing going missing: a copy of the page, in the look it has
// now, lies over it; the page under it changes once; and the copy fades away (opacity alone, so the
// gpu does it). every word is in the same place in both, so it only changes colour. between a light look and a dark one the
// words would meet their paper half way, both grey: a second copy, of the words alone, lies on top, solid,
// and turns from the one ink to the other at the middle, where either reads. it is not a view
// transition: safari keeps pictures of the page for each of those, and runs out of memory.

/** one copied part: what is copied, where the copy goes, and how it lies there */
export type Part = { of: HTMLElement; into: HTMLElement; css: string; scroll?: boolean; hide?: string; top?: boolean };

// rules that hang off <html data-pref-theme> would reach the copy too. on these elements what such
// rules set is written onto the copy itself, so it keeps the look it was made in
const FIXED = '.mtn, .chip, .chip *, .still, .oil picture, .clay, .life, .day, .night, .wall, .strip';
const PROPS = ['display', 'visibility', 'opacity', 'filter', 'background-image', 'background-color', 'color'];

// every custom property the site's css sets
let names: string[] | null = null;
function tokens() {
	if (names) return names;
	const set = new Set<string>();
	const walk = (rules: CSSRuleList) => {
		for (const r of rules) {
			const s = (r as CSSStyleRule).style;
			if (s) for (const n of s) n.startsWith('--') && set.add(n);
			if ((r as CSSGroupingRule).cssRules) walk((r as CSSGroupingRule).cssRules);
		}
	};
	for (const s of document.styleSheets)
		try {
			walk(s.cssRules);
		} catch {}
	return (names = [...set]);
}

// what was last written on an element of a copy: a style is only written when it has changed
const wrote = new WeakMap<HTMLElement, Map<string, string>>();
function put(el: HTMLElement, n: string, v: string) {
	let m = wrote.get(el);
	if (!m) wrote.set(el, (m = new Map()));
	if (m.get(n) === v) return;
	m.set(n, v);
	el.style.setProperty(n, v);
}

type Copy = { ink: boolean; part: Part; box: HTMLElement; root: HTMLElement; pairs: [HTMLElement, HTMLElement][]; art: [HTMLCanvasElement, HTMLCanvasElement][] };

export function melter(parts: () => Part[]) {
	let copies: Copy[] = [];
	let turn = 0;
	let pending: (() => void) | null = null;
	let fading = false;

	/** a copy of the page lies on the page itself, over what is on screen and some way under it. (pinned to the
	 *  window it would stop above a phone browser's own bar, and the page under that would change first) */
	function lay(c: Copy) {
		if (!c.part.scroll) return;
		c.box.style.top = `${scrollY}px`;
		c.box.style.height = `${Math.min(innerHeight + 240, document.documentElement.scrollHeight - scrollY)}px`;
		c.box.scrollTop = scrollY;
	}

	/** a copy with nothing in it that is not on screen or not seen: those keep only their size */
	function copy(part: Part, ink: boolean) {
		const from: HTMLElement[] = [];
		const to: HTMLElement[] = [];
		const gone = `script, .pane[popover], .grip, .paint, .stills, .toys${part.hide ? `, ${part.hide}` : ''}${ink ? ', .mtn, canvas, img, picture, .oil' : ''}`;
		const walk = (n: Node, deep: number): Node => {
			if (!(n instanceof Element)) return n.cloneNode();
			const c = n.cloneNode() as HTMLElement;
			from.push(n as HTMLElement);
			to.push(c);
			const block = deep > 0 && deep < 4 && n instanceof HTMLElement && getComputedStyle(n).display !== 'contents';
			const r = deep > 0 && (block || n.matches(gone)) ? n.getBoundingClientRect() : null;
			const off = r && block && r.height > 0 && (r.bottom < -80 || r.top > innerHeight + 240);
			if (r && (off || n.matches(gone))) {
				c.style.visibility = 'hidden';
				if (n instanceof HTMLElement && n.offsetHeight) {
					c.style.boxSizing = 'border-box';
					c.style.width = `${n.offsetWidth}px`;
					c.style.height = `${n.offsetHeight}px`;
					c.style.minHeight = '0';
					c.style.flex = 'none';
				}
				from.pop();
				to.pop();
				return c;
			}
			for (const k of n.childNodes) c.append(walk(k, deep + 1));
			return c;
		};
		return { root: walk(part.of, 0) as HTMLElement, from, to };
	}

	function build() {
		drop();
		const ps = parts();
		for (const [part, ink] of [...ps.filter((p) => !p.top).map((p) => [p, false] as const), ...ps.map((p) => [p, true] as const)]) {
			const { root, from, to } = copy(part, ink);
			const pairs: [HTMLElement, HTMLElement][] = [];
			const art: [HTMLCanvasElement, HTMLCanvasElement][] = [];
			if (part.of.matches(FIXED)) pairs.push([part.of, root]);
			from.forEach((f, i) => {
				const t = to[i];
				if (f.matches(FIXED)) pairs.push([f, t]);
				if (f instanceof HTMLCanvasElement && !f.closest('.toys')) art.push([f, t as HTMLCanvasElement]);
				if (f instanceof HTMLImageElement) (t as HTMLImageElement).loading = 'eager';
			});
			// a copied island must not wake; nor be found by anything that looks for the real one
			for (const r of root.querySelectorAll('ogygia-region')) {
				const d = document.createElement('div');
				d.style.display = 'contents';
				d.append(...r.childNodes);
				r.replaceWith(d);
			}
			for (const s of root.querySelectorAll('script')) s.remove();
			const box = part.scroll ? document.createElement('div') : root;
			box.classList.add('melt');
			if (ink) box.classList.add('melt-ink');
			box.inert = true;
			box.setAttribute('aria-hidden', 'true');
			box.style.cssText += `;${part.css};pointer-events:none;will-change:opacity;opacity:0`;
			if (part.scroll) box.append(root);
			const c = { ink, part, box, root, pairs, art };
			copies.push(c);
			freeze(c);
		}
		// only once all are made, so none is copied into another
		for (const { part, box } of copies) {
			part.into.append(box);
		}
		for (const c of copies) lay(c);
	}

	/** give the copies the look the page has now */
	function freeze(c: Copy) {
		const html = getComputedStyle(document.documentElement);
		const body = getComputedStyle(document.body);
		const own = getComputedStyle(c.part.of);
		put(c.box, 'color', own.color);
		for (const n of tokens()) put(c.box, n, (c.part.scroll ? html : own).getPropertyValue(n));
		// as pictures: safari takes the status bar's colour from a background colour
		if (c.part.scroll) {
			c.box.style.backgroundImage = `linear-gradient(${/, 0\)$|transparent/.test(body.backgroundColor) ? html.backgroundColor : body.backgroundColor} 0 0)`;
			if (c.ink) c.box.style.backgroundImage = 'none';
			c.root.style.color = own.color;
		}
		for (const [f, t] of c.pairs) {
			const s = getComputedStyle(f);
			for (const p of PROPS) put(t, p, s.getPropertyValue(p));
			if (f.matches('.mtn')) continue;
			if (!f.matches('.chip *')) for (const n of tokens()) put(t, n, s.getPropertyValue(n));
			else for (const n of ['--x', '--i']) put(t, n, s.getPropertyValue(n));
		}
		for (const [f, t] of c.ink ? [] : c.art) {
			t.style.opacity = f.style.opacity;
			if (!f.width || !+getComputedStyle(f).opacity) continue;
			if (t.width !== f.width) t.width = f.width;
			if (t.height !== f.height) t.height = f.height;
			const g = t.getContext('2d');
			g?.clearRect(0, 0, t.width, t.height);
			g?.drawImage(f, 0, 0);
		}
		// the toys are drawn by webgl and cannot be copied: they are seen through a hole in the copy
		const toys = c.part.scroll && c.part.of.querySelector('.toys')?.getBoundingClientRect();
		// words that have gone under the pinned header are not drawn over it
		const top = c.ink && c.part.scroll && c.part.of.querySelector(':scope > .top')?.getBoundingClientRect();
		// (its own words are in a copy of their own, with nothing else)
		if (c.ink && c.part.scroll) for (const t of c.root.children as HTMLCollectionOf<HTMLElement>) if (top && t.matches('.top') !== !!c.part.top) t.style.opacity = '0';
		const from = top && !c.part.top ? top.bottom : 0;
		c.box.style.clipPath =
			toys && !c.part.top && toys.top < innerHeight && toys.bottom > 0
				? `polygon(evenodd, 0 ${from}px, 100% ${from}px, 100% 100%, 0 100%, 0 ${from}px, 0 ${toys.top}px, 100% ${toys.top}px, 100% ${toys.bottom}px, 0 ${toys.bottom}px, 0 ${toys.top}px)`
				: from
					? `inset(${from}px 0 0 0)`
					: c.part.scroll
						? 'none'
						: c.box.style.clipPath;
	}

	/** the pictures on screen are ready to be drawn */
	function drawn() {
		const imgs = copies.flatMap((c) => [...c.box.querySelectorAll('img')]).filter((i) => {
			const r = i.getBoundingClientRect();
			return r.width && r.bottom > 0 && r.top < innerHeight;
		});
		return Promise.race([
			Promise.allSettled(imgs.map((i) => i.decode())).then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))),
			new Promise((r) => setTimeout(r, 120)),
		]);
	}

	function drop() {
		for (const c of copies) c.box.remove();
		copies = [];
		fading = false;
	}

	/** is the page's paper dark? (its text is light) */
	const dark = () => (getComputedStyle(document.body).color.match(/[\d.]+/g) ?? []).slice(0, 3).reduce((a, v) => a + +v, 0) > 380;

	let armed: Promise<unknown> | null = null;
	return {
		/** make the copies, ahead of time */
		arm() {
			if (fading || copies.length) return;
			build();
			armed = drawn();
		},
		/** `write` changes the page; `keep`: the copies stay for the next change */
		run(write: () => void, done: () => void = () => {}, keep = false) {
			const mine = ++turn;
			if (fading || !copies.length) build(), (armed = drawn());
			pending = write;
			(armed ?? Promise.resolve()).then(() => {
				if (mine !== turn) return;
				fading = true;
				const was = dark();
				for (const c of copies) lay(c), (c.box.style.opacity = c.ink ? '0' : '1');
				pending = null;
				write();
				const inks = dark() !== was ? copies.filter((c) => c.ink) : [];
				for (const c of inks) c.box.style.opacity = '1';
				if (inks.length) setTimeout(() => mine === turn && inks.forEach(freeze), 16 + 170);
				// the page under it is drawn in its new look first, then the copy goes
				requestAnimationFrame(() => {
					if (mine !== turn) return;
					Promise.all(
						copies.filter((c) => !c.ink).map((c) => c.box.animate({ opacity: [1, 0] }, { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).finished),
					).then(() => {
						if (mine !== turn) return;
						fading = false;
						if (keep) {
							for (const c of copies) {
								c.box.style.opacity = '0';
								for (const a of c.box.getAnimations()) a.cancel();
								freeze(c);
							}
							armed = drawn();
						} else drop();
						done();
					}, () => {});
				});
			});
		},
		/** is a change on its way, not yet made? */
		waiting: () => pending != null,
		/** make it now, with no fade */
		flush() {
			turn++;
			const w = pending;
			pending = null;
			w?.();
			drop();
		},
		/** forget it */
		cancel() {
			turn++;
			pending = null;
			drop();
		},
		drop: () => fading || pending || drop(),
	};
}
