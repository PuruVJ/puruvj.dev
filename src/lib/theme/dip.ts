import { look, between_of } from '../home/dusk.ts';

/** the paper of a look along the day (see dusk.ts) */
export const paper_at = (pos: number) => {
	const b = between_of(pos);
	return look(b, b, 1).vars.find(([n]) => n === '--paper')?.[1] ?? 'transparent';
};

// on every page but home: a flat sheet of the next look's paper fades up over the page, the page
// changes once behind it, and it fades away. a view transition looked the same and kept pictures of
// the page that safari is slow to let go of.
let el: HTMLElement | null = null;
let turn = 0;
let pending: (() => void) | null = null;

export function dip(pos: number, write: () => void, done: () => void = () => {}) {
	const mine = ++turn;
	const first = !el;
	if (!el || !el.isConnected) {
		el = document.createElement('div');
		// under the pinned header. a picture, not a background colour: safari would colour the status bar from that
		el.style.cssText = 'position:fixed;inset:0;z-index:39;pointer-events:none;opacity:0';
		document.body.append(el);
	}
	const sheet = el;
	const from = first ? 0 : +getComputedStyle(sheet).opacity;
	sheet.style.backgroundImage = `linear-gradient(${paper_at(pos)} 0 0)`;
	pending = write;
	const run = (a: number, b: number, duration: number) =>
		sheet.animate({ opacity: [a, b] }, { duration, easing: 'ease-in-out', fill: 'forwards' }).finished;
	run(from, 1, 130).then(() => {
		if (mine !== turn) return;
		pending = null;
		write();
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				if (mine !== turn) return;
				run(1, 0, 210).then(() => {
					if (mine !== turn) return;
					sheet.remove();
					el = null;
					done();
				}, () => {});
			}),
		);
	}, () => {});
}

/** is a change on its way? */
export const dipping = () => pending != null;

/** leaving the page: what was chosen is kept now */
export function flush_dip() {
	turn++;
	const w = pending;
	pending = null;
	w?.();
	el?.remove();
	el = null;
}
