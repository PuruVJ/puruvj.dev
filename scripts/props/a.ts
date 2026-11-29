import { THREE, W, P2, cyl, tor, part, lathe, sweep, rbox, PALE, MID, DK, WHITE, PI } from './kit.ts';

export default {
	// a telephone's handset, off the hook: who calls back
	handset: () => {
		const q = new THREE.Group();
		part(sweep([[-0.78, 0.2, 0.12], [-0.6, 0.24, -0.16], [-0.3, 0.26, -0.28], [0.3, 0.26, -0.28], [0.6, 0.24, -0.16], [0.78, 0.2, 0.12]], (t: number) => 0.13 + 0.05 * Math.abs(t - 0.5) * 2, 60, 18), MID, [0, 0, 0], 1, [0, 0, 0], q);
		for (const s of [-1, 1]) {
			part(cyl(0.3, 0.24, 0.35), MID, [s * 0.76, 0.22, 0.08], 1, [PI / 2, 0, s * 0.18], q);
			part(cyl(0.31, 0.06), WHITE, [s * 0.76 - s * 0.03, 0.22, 0.3], 1, [PI / 2, 0, s * 0.18], q);
		}
		q.rotation.y = 0.35;
		q.position.z = -0.12;
		const c: any = [];
		for (let i = 0; i <= 150; i++) { const t = i / 150; const a = t * PI * 2 * 13; c.push([-0.72 + t * 1.7 + Math.cos(a) * 0.05, 0.12 + Math.sin(a) * 0.07, 0.42 + Math.sin(t * PI * 0.8) * 0.42 + Math.sin(a) * 0.1]); }
		W.add(q);
		P2(sweep(c, () => 0.026, 700, 8), DK);
	},
	// a 3.5 inch disk: the file to read and the file to write
	floppy: () => {
		const q = new THREE.Group();
		part(rbox(1.5, 0.12, 1.5, 0.05), MID, [0, 0.1, 0], 1, [0, 0, 0], q);
		part(rbox(0.8, 0.05, 0.5, 0.02), WHITE, [0.05, 0.16, -0.5], 1, [0, 0, 0], q);
		part(rbox(0.2, 0.05, 0.32, 0.02), DK, [0.2, 0.175, -0.5], 1, [0, 0, 0], q);
		part(rbox(1.1, 0.04, 0.72, 0.02), WHITE, [0, 0.16, 0.34], 1, [0, 0, 0], q);
		for (const z of [0.2, 0.36, 0.52]) part(rbox(0.8, 0.02, 0.035, 0.01), DK, [0, 0.185, z], 1, [0, 0, 0], q);
		q.rotation.set(0.1, -0.35, 0.04);
		W.add(q);
	},
};
