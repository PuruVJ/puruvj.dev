// the one audio context the whole site shares (the toys, the pizza line, the 404's paper), so it
// lives on as pages change. nothing is made until something that sounds is first touched.
//
// on an iphone three things make a context go quiet, and all of them are undone by the next touch:
// - a finger coming down is not leave to play; a finger lifting is. so it is started again then
// - a call, siri, the screen locking or another app leaves it 'interrupted'
// - now and then it says 'running' but its clock has stopped. then it is thrown away and made new

type Shared = { ac: AudioContext | null; on: boolean };
// kept on window: each island is its own bundle, and there must still be only one
const shared: Shared = (((globalThis as any).__audio as Shared | undefined) ??= { ac: null, on: false });

function make() {
	const AC = window.AudioContext ?? (window as any).webkitAudioContext;
	shared.ac = AC ? (new AC() as AudioContext) : null;
}

let checking = false;
function start(sure: boolean) {
	const ac = shared.ac;
	if (!ac) return;
	if (ac.state === 'closed') return make();
	// (safari's own state, not in the types)
	if (ac.state !== 'running') ac.resume().catch(() => {});
	if (!sure || checking) return;
	// a moment after a touch that is leave to play, its clock must be going
	checking = true;
	setTimeout(() => {
		const t = ac.currentTime;
		setTimeout(() => {
			checking = false;
			if (ac !== shared.ac || document.hidden || ac.currentTime !== t) return;
			ac.close().catch(() => {});
			make();
			start(false);
		}, 250);
	}, 350);
}

/** call when something that sounds is touched: makes the context the first time, wakes it after */
export function wake_audio() {
	if (!shared.ac) make();
	if (!shared.on) {
		shared.on = true;
		const lift = () => start(true);
		for (const t of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(t, lift, { capture: true, passive: true });
	}
	start(false);
}

/** the context, if it has been made. it can be a new one from one touch to the next */
export const audio = () => shared.ac;
