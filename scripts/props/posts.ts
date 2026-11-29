// the designed posts: one object each, used nowhere else. whole, with the whole of its shadow, inside the picture
import { THREE, W, P2, cyl, tor, part, lathe, sweep, rbox, PALE, MID, DK, WHITE, RED, PI } from './kit.ts';

/** how it lies there: a stronger shadow, off to the right and a little to the front */
const lie = (s = 0.82, r = 0, x = -0.15, z = 0) => {
	W.userData.shadow = 0.5;
	W.userData.key = [-6.5, 8, -2.4];
	W.userData.nb = 0.02;
	W.scale.setScalar(s);
	W.rotation.y = r;
	W.position.set(x, 0, z);
};
const ball = (r: number, m: any, p: any, sc: any = 1, rot: any = [0, 0, 0]) => P2(new THREE.SphereGeometry(r, 48, 32), m, p, sc, rot);
/** a flat shape cut from a slab, lying on the table */
const slab = (pts: [number, number][], h: number, m: any, p: any = [0, 0, 0], r: any = [0, 0, 0], holes: [number, number][][] = []) => {
	const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
	for (const hole of holes) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
	const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 24 });
	return P2(g.rotateX(-PI / 2), m, p, 1, r);
};
const rod = (pts: any, r: number, m: any, n = 60) => P2(sweep(pts, () => r, n, 14), m);

export default {
	// my first blog: an egg, just cracked
	egg: () => {
		P2(lathe([[0, 0.02], [0.3, 0.04], [0.5, 0.22], [0.56, 0.48], [0.53, 0.6], [0.49, 0.58], [0.5, 0.46], [0.44, 0.24], [0, 0.1]], 44), PALE, [-0.35, 0, 0.1], 1, [0.1, 0, 0.1]);
		ball(0.33, RED, [-0.34, 0.4, 0.1], [1, 0.75, 1]);
		P2(lathe([[0, 0.62], [0.2, 0.58], [0.42, 0.34], [0.53, 0.04], [0.48, 0.04], [0.38, 0.3], [0, 0.55]], 44), PALE, [0.62, 0.34, -0.05], 1, [0.2, 0.3, -1.1]);
		ball(0.07, PALE, [0.2, 0.04, 0.72], [1.4, 0.4, 1]);
		ball(0.05, PALE, [0.5, 0.03, 0.64], [1, 0.4, 1.5]);
		lie(0.82, 0, -0.28, 0);
	},
	// pitfalls of stencil helmet: a helmet
	helmet: () => {
		P2(new THREE.SphereGeometry(0.86, 48, 32, 0, PI * 2, 0, PI * 0.5), MID, [0, 0.14, 0], [1.12, 0.94, 0.95]);
		P2(tor(0.87, 0.07).rotateX(PI / 2), DK, [0, 0.16, 0], [1.12, 1, 0.95]);
		P2(rbox(0.6, 0.07, 1.0, 0.03), MID, [1.02, 0.17, 0], 1, [0, 0, -0.14]);
		P2(sweep([[-0.8, 0.55, 0], [-0.4, 0.92, 0], [0, 1.0, 0], [0.4, 0.92, 0], [0.86, 0.55, 0]], () => 0.085, 40, 14), PALE);
		lie(0.8, -0.5, -0.2, 0.05);
	},
	// stencil router events: a plug, not in anything
	plug: () => {
		P2(cyl(0.36, 0.56, 0.28), MID, [0.36, 0.36, 0.2], 1, [0, 0, -PI / 2]);
		P2(cyl(0.4, 0.14), DK, [0.82, 0.38, 0.2], 1, [0, 0, -PI / 2]);
		for (const z of [0.03, 0.37]) P2(cyl(0.06, 0.4), PALE, [0.95, 0.38, z], 1, [0, 0, -PI / 2]);
		rod([[0.4, 0.34, 0.2], [0.1, 0.2, 0.16], [-0.25, 0.08, -0.1], [-0.55, 0.07, -0.5], [-1.0, 0.07, -0.4], [-0.95, 0.07, 0.1], [-0.45, 0.07, 0.35], [-0.5, 0.07, 0.7], [-1.1, 0.07, 0.72]], 0.07, DK, 160);
		lie(0.8, 0.25, -0.16, 0);
	},
	// google fonts: a piece of metal type
	type: () => {
		P2(rbox(0.95, 1.0, 0.7, 0.06), MID, [0, 0.5, 0]);
		P2(rbox(0.97, 0.1, 0.72, 0.03), DK, [0, 0.28, 0]);
		P2(tor(0.21, 0.075).rotateX(PI / 2), RED, [-0.06, 1.05, 0.02], [1, 1, 1.05]);
		P2(rbox(0.12, 0.16, 0.5, 0.04), RED, [0.2, 1.05, 0.02]);
		lie(0.86, 0.5, -0.2, 0.1);
	},
	// web workers: two cars, the slow one in front
	cars: () => {
		const car = (x: number, z: number, m: any, l: number, h: number, low: number) => {
			P2(rbox(l, h, 0.46, 0.09), m, [x, 0.12 + h / 2, z]);
			P2(rbox(l * 0.5, low, 0.4, 0.09), m, [x - 0.04, 0.12 + h + low / 2 - 0.03, z]);
			P2(rbox(l * 0.4, low * 0.5, 0.42, 0.03), DK, [x - 0.04, 0.12 + h + low / 2, z]);
			for (const a of [-1, 1]) for (const b of [-1, 1]) P2(cyl(0.12, 0.1), DK, [x + a * l * 0.3, 0.12, z + b * 0.24 + (b > 0 ? -0.05 : 0.05)], 1, [PI / 2, 0, 0]);
		};
		car(0.5, 0, MID, 0.84, 0.32, 0.28);
		car(-0.55, 0, RED, 1.0, 0.2, 0.15);
		lie(1.0, 0.3, -0.12, 0.1);
	},
	// noopener: a safety pin
	pin: () => {
		rod([[-1.0, 0.1, 0.16], [-0.4, 0.1, 0.22], [0.2, 0.1, 0.24], [0.95, 0.1, 0.22]], 0.065, PALE);
		rod([[-1.0, 0.1, 0.16], [-1.2, 0.1, 0.02], [-1.12, 0.14, -0.18], [-0.95, 0.18, -0.12], [-0.98, 0.18, 0.04], [-0.8, 0.14, -0.12], [-0.2, 0.16, -0.26], [0.8, 0.5, -0.5]], 0.065, PALE, 120);
		P2(rbox(0.46, 0.22, 0.62, 0.1), MID, [1.02, 0.13, 0.02]);
		lie(0.88, 0.3, -0.16, 0.02);
		for (const m of W.children) m.position.y += 0.16;
	},
} as Record<string, () => void>;
