// the one audio context the whole site shares (the toys, the pizza line, the 404's paper), so it
// lives on as pages change.
//
// on an iphone only a tap is leave to play sound: a finger coming down is not, and neither is the
// end of a drag. so the first tap anywhere on the site (a link, a theme, the page itself) starts the
// context, and puts it to sleep; after that it wakes without asking, at the first touch of a toy.
// a call, siri or the lock screen can leave it 'interrupted', or 'running' with its clock stopped:
// the next touch wakes it, and the next tap makes a new one if it will not.
import { script } from 'ogygia';

type Shared = { ac: AudioContext | null; free: boolean; on: boolean };
// kept on window: each island is its own bundle, and there must still be only one
const shared = (): Shared => ((globalThis as any).__audio ??= { ac: null, free: false, on: false });

/** the first tap, anywhere, on any page: before any island has woken */
export const first_tap = () =>
	script(() => {
		var S = ((window as any).__audio = { ac: null as AudioContext | null, free: false, on: false });
		var TAPS = ['touchend', 'click', 'keydown'];
		var tap = function () {
			try {
				var AC = window.AudioContext || (window as any).webkitAudioContext;
				if (S.free || !AC || localStorage.getItem('toys-muted') === '1') return;
				var ac = (S.ac = S.ac || new AC());
				ac.resume().then(function () {
					if (S.free || ac.state !== 'running') return;
					S.free = true;
					TAPS.forEach(function (t) {
						removeEventListener(t, tap, true);
					});
					dispatchEvent(new Event('audio-free'));
					// nothing has asked for it yet: it sleeps
					if (!S.on) ac.suspend();
				});
			} catch {}
		};
		TAPS.forEach(function (t) {
			addEventListener(t, tap, true);
		});
	});

function make() {
	const AC = window.AudioContext ?? (window as any).webkitAudioContext;
	shared().ac = AC ? (new AC() as AudioContext) : null;
}

let checking = false;
// one whose clock did not go after a tap, and where its clock stood. it is only replaced inside the next
// tap, and only if it still has not gone: a new one made at any other time is not let play on an iphone
let stuck: { ac: AudioContext; t: number } | null = null;
function start(tap: boolean) {
	const ac = shared().ac;
	if (!ac) return;
	if (tap && stuck) {
		const dead = stuck.ac === ac && ac.currentTime === stuck.t;
		stuck = null;
		if (dead) {
			ac.close().catch(() => {});
			make();
			return shared().ac?.resume().catch(() => {});
		}
	}
	if (ac.state === 'closed') {
		make();
		return shared().ac?.resume().catch(() => {});
	}
	// (safari has states of its own, not in the types)
	if (ac.state !== 'running') ac.resume().catch(() => {});
	if (!tap || checking) return;
	// a moment after a tap, its clock must be going
	checking = true;
	setTimeout(() => {
		const t = ac.currentTime;
		const said = ac.state;
		setTimeout(() => {
			checking = false;
			// still waiting for leave to play is not the same as broken
			if (ac !== shared().ac || document.hidden || ac.currentTime !== t) return;
			if (said !== 'running' && !shared().free) return;
			stuck = { ac, t };
		}, 250);
	}, 350);
}

/** call when something that sounds is touched: makes the context the first time, wakes it after */
export function wake_audio() {
	const s = shared();
	if (!s.ac) make();
	if (!s.on) {
		s.on = true;
		for (const t of ['touchend', 'pointerup', 'click', 'keydown'])
			addEventListener(t, () => start(t === 'click' || t === 'keydown'), { capture: true, passive: true });
		// back from another app, or the lock screen
		document.addEventListener('visibilitychange', () => document.hidden || start(false));
	}
	start(false);
}

/** the context, if it has been made. it can be a new one from one touch to the next */
export const audio = () => shared().ac;

/** is this a touch screen nobody has tapped yet? then a drag makes no sound, and a tap is needed */
export const needs_tap = () =>
	!shared().free && shared().ac?.state !== 'running' && matchMedia('(pointer: coarse)').matches;
