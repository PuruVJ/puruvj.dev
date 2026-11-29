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
	// tech stack & design, and the golden ratio: a nautilus
	shell: () => {
		const pts: any = [];
		const n = 260;
		for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 4.6; const r = 0.055 * Math.exp(a * 0.185); pts.push([Math.cos(a) * r, 0.1 + r * 0.42, Math.sin(a) * r]); }
		P2(sweep(pts, (t: number) => 0.05 + 0.36 * Math.pow(t, 2.6), 420, 30), PALE);
		P2(cyl(0.26, 0.03), DK, [0, 0, 0], 0.01);
		lie(0.82, 0.5, -0.1, 0.05);
	},
	// blogging with markdown: a pen's nib
	nib: () => {
		slab([[-1.0, 0.12], [-0.35, 0.34], [0.25, 0.3], [0.5, 0.2], [0.5, -0.2], [0.25, -0.3], [-0.35, -0.34], [-1.0, -0.12], [-1.28, 0]], 0.08, PALE, [0, 0.12, 0], [0, 0, 0.1]);
		P2(rbox(0.62, 0.02, 0.03, 0.01), DK, [-0.78, 0.17, 0], 1, [0, 0, 0.1]);
		P2(cyl(0.07, 0.04), DK, [-0.42, 0.2, 0], 1, [0, 0, 0.1]);
		P2(cyl(0.24, 0.9, 0.28), DK, [0.42, 0.26, 0], 1, [0, 0, -PI / 2 + 0.05]);
		P2(cyl(0.29, 0.1), RED, [0.46, 0.27, 0], 1, [0, 0, -PI / 2 + 0.05]);
		lie(0.82, 0.45, -0.1, 0);
	},
	// image optimization: a camera
	camera: () => {
		P2(rbox(1.5, 0.92, 0.5, 0.14), MID, [0, 0.46, 0]);
		P2(rbox(0.5, 0.22, 0.42, 0.06), DK, [0, 0.98, 0]);
		P2(cyl(0.12, 0.12), RED, [0.52, 0.9, 0]);
		P2(cyl(0.38, 0.34, 0.34), DK, [0, 0.46, 0.22], 1, [PI / 2, 0, 0]);
		P2(tor(0.33, 0.05), PALE, [0, 0.46, 0.55]);
		ball(0.2, WHITE, [0, 0.46, 0.5], [1, 1, 0.4]);
		lie(0.84, 0.4, -0.2, 0);
	},
	// gif to mp4: the cupcake
	cupcake: () => {
		P2(cyl(0.42, 0.55, 0.6), MID, [0, 0, 0]);
		for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; P2(sweep([[Math.cos(a) * 0.43, 0.02, Math.sin(a) * 0.43], [Math.cos(a) * 0.61, 0.54, Math.sin(a) * 0.61]], () => 0.04, 8, 8), MID); }
		const pts: any = [];
		for (let i = 0; i <= 160; i++) { const t = i / 160; const a = t * PI * 6; const r = 0.46 * (1 - t) + 0.02; pts.push([Math.cos(a) * r, 0.62 + t * 0.6, Math.sin(a) * r]); }
		P2(sweep(pts, (t: number) => 0.2 - t * 0.1, 260, 16), PALE);
		ball(0.14, RED, [0.02, 1.34, 0]);
		lie(0.78, 0, -0.25, 0.1);
	},
	// tag-along commits: a suitcase, with a tag on it
	suitcase: () => {
		P2(rbox(1.5, 0.95, 0.5, 0.12), MID, [0, 0.5, 0]);
		for (const x of [-0.5, 0.5]) P2(rbox(0.12, 1.0, 0.54, 0.04), DK, [x, 0.5, 0]);
		P2(tor(0.2, 0.05, PI), DK, [0, 0.96, 0]);
		rod([[0.16, 1.06, 0.05], [0.3, 0.95, 0.26], [0.34, 0.8, 0.32]], 0.018, DK);
		P2(rbox(0.26, 0.4, 0.04, 0.03), RED, [0.36, 0.6, 0.33], 1, [-0.1, 0, 0.12]);
		lie(0.82, 0.4, -0.2, 0.05);
	},
	// blog every single week: a desk calendar
	calendar: () => {
		P2(rbox(1.5, 0.12, 0.8, 0.05), DK, [0, 0.06, 0]);
		P2(rbox(1.35, 1.0, 0.16, 0.05), PALE, [0, 0.6, 0.02], 1, [-0.2, 0, 0]);
		P2(rbox(1.37, 0.26, 0.18, 0.05), RED, [0, 0.98, -0.06], 1, [-0.2, 0, 0]);
		for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) P2(rbox(0.13, 0.1, 0.05, 0.03), r === 1 && c === 2 ? RED : MID, [-0.46 + c * 0.23, 0.72 - r * 0.2, 0.1 + r * 0.04], 1, [-0.2, 0, 0]);
		for (const x of [-0.35, 0.35]) P2(tor(0.1, 0.03), DK, [x, 1.14, -0.09], 1, [0, PI / 2, 0]);
		lie(0.84, 0.35, -0.2, 0.05);
	},
	// prettier: a comb
	comb: () => {
		P2(rbox(1.9, 0.12, 0.3, 0.06), MID, [0, 0.16, -0.24]);
		for (let i = 0; i < 17; i++) P2(rbox(0.055, 0.1, 0.56, 0.025), MID, [-0.86 + i * 0.1075, 0.16, 0.14]);
		for (const x of [-0.91, 0.91]) P2(rbox(0.1, 0.12, 0.6, 0.04), MID, [x, 0.16, 0.12]);
		lie(0.84, 0.4, -0.1, 0);
	},
	// top level await: a flag, at the top
	summit: () => {
		P2(new THREE.ConeGeometry(0.85, 0.95, 7, 10), MID, [0, 0.46, 0]);
		P2(new THREE.ConeGeometry(0.5, 0.55, 6, 8), DK, [0.62, 0.26, 0.22]);
		P2(new THREE.ConeGeometry(0.28, 0.32, 7, 6), PALE, [0, 0.79, 0]);
		rod([[0, 0.88, 0], [0.02, 1.5, 0]], 0.025, DK);
		P2(new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [0.46, 0.15], [0, 0.32]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), RED, [0.03, 1.18, -0.02]);
		lie(0.76, 0.1, -0.25, 0.15);
	},
	// an ode to typescript: a heart
	heart: () => {
		const s = new THREE.Shape();
		s.moveTo(0, -0.72);
		s.bezierCurveTo(-0.5, -0.36, -0.86, -0.05, -0.8, 0.34);
		s.bezierCurveTo(-0.74, 0.7, -0.22, 0.76, 0, 0.36);
		s.bezierCurveTo(0.22, 0.76, 0.74, 0.7, 0.8, 0.34);
		s.bezierCurveTo(0.86, -0.05, 0.5, -0.36, 0, -0.72);
		P2(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.16, bevelSegments: 10, curveSegments: 30 }).rotateX(-PI / 2), RED, [0, 0.16, 0], 1, [0.06, 0.3, 0.05]);
		lie(0.92, 0, -0.15, 0);
	},
	// typescript without typescript: dark glasses
	shades: () => {
		for (const x of [-0.5, 0.5]) {
			P2(tor(0.36, 0.06), MID, [x, 0.42, 0], [1.08, 0.88, 1], [-0.12, 0, 0]);
			P2(cyl(0.35, 0.05), DK, [x, 0.42, -0.02], [1.06, 1, 0.86], [PI / 2 - 0.12, 0, 0]);
		}
		rod([[-0.14, 0.5, 0.02], [0, 0.56, 0.05], [0.14, 0.5, 0.02]], 0.05, MID, 20);
		for (const x of [-1, 1]) rod([[x * 0.88, 0.5, 0], [x * 0.95, 0.5, -0.12], [x * 0.92, 0.42, -0.8], [x * 0.86, 0.12, -1.15]], 0.045, MID, 50);
		lie(0.84, 0.45, -0.05, 0.4);
	},
	// an array or a tuple: salt and pepper, two that look the same
	shakers: () => {
		for (const [x, z, m, c] of [[-0.42, 0.05, PALE, DK], [0.42, -0.05, DK, PALE]] as any[]) {
			P2(lathe([[0, 0], [0.34, 0], [0.36, 0.06], [0.24, 0.5], [0.26, 0.8], [0.22, 0.84], [0, 0.84]], 40), m, [x, 0, z]);
			P2(lathe([[0, 0], [0.26, 0], [0.27, 0.1], [0.2, 0.26], [0, 0.32]], 40), c, [x, 0.84, z]);
			for (let i = 0; i < 4; i++) ball(0.025, m, [x + Math.cos(i * 1.57) * 0.09, 1.15, z + Math.sin(i * 1.57) * 0.09]);
		}
		lie(0.82, 0.35, -0.2, 0.1);
	},
	// moving to preact in ten minutes: a stopwatch
	stopwatch: () => {
		P2(cyl(0.78, 0.22), MID, [0, 0.02, 0]);
		P2(cyl(0.66, 0.05), WHITE, [0, 0.22, 0]);
		P2(tor(0.72, 0.07).rotateX(PI / 2), DK, [0, 0.23, 0]);
		for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; P2(rbox(0.05, 0.03, i % 3 ? 0.08 : 0.15, 0.01), DK, [Math.sin(a) * 0.54, 0.28, -Math.cos(a) * 0.54], 1, [0, -a, 0]); }
		P2(rbox(0.06, 0.04, 0.46, 0.02), RED, [-0.12, 0.3, -0.14], 1, [0, 0.75, 0]);
		P2(cyl(0.06, 0.07), RED, [0, 0.27, 0]);
		P2(rbox(0.2, 0.16, 0.2, 0.05), DK, [0, 0.12, -0.88]);
		P2(tor(0.16, 0.045).rotateX(PI / 2), PALE, [0, 0.12, -1.05]);
		lie(0.86, -0.3, -0.12, 0.1);
	},
	// mindblowing tricks: a bomb, its fuse lit
	bomb: () => {
		ball(0.62, DK, [0, 0.6, 0]);
		P2(cyl(0.17, 0.2), MID, [0.18, 1.08, -0.08], 1, [-0.15, 0, -0.3]);
		rod([[0.24, 1.26, -0.1], [0.34, 1.42, -0.1], [0.52, 1.46, 0], [0.64, 1.32, 0.1]], 0.035, PALE);
		ball(0.09, RED, [0.66, 1.28, 0.12]);
		for (let i = 0; i < 5; i++) { const a = i * 1.26; P2(rbox(0.03, 0.16, 0.03, 0.014), RED, [0.66 + Math.cos(a) * 0.13, 1.28 + Math.sin(a) * 0.13, 0.14], 1, [0, 0, a - PI / 2]); }
		lie(0.78, 0, -0.25, 0.15);
	},
	// the dock: a magnifying glass
	lens: () => {
		P2(tor(0.52, 0.08).rotateX(PI / 2), MID, [-0.3, 0.3, -0.12], 1, [0, 0, 0.12]);
		P2(cyl(0.5, 0.05), WHITE, [-0.3, 0.27, -0.12], 1, [0, 0, 0.12]);
		rod([[0.14, 0.3, 0.14], [0.36, 0.24, 0.28]], 0.06, PALE, 10);
		rod([[0.36, 0.24, 0.28], [1.05, 0.11, 0.7]], 0.1, DK, 20);
		lie(0.86, 0.1, -0.12, 0);
	},
	// css modules: a pair of scissors
	scissors: () => {
		slab([[-1.2, 0.02], [0.1, 0.12], [0.22, 0.02], [0.1, -0.06]], 0.05, PALE, [0, 0.14, 0], [0, 0.22, 0]);
		slab([[-1.2, -0.02], [0.1, -0.12], [0.22, -0.02], [0.1, 0.06]], 0.05, PALE, [0, 0.2, 0], [0, -0.22, 0]);
		P2(cyl(0.06, 0.16), DK, [0, 0.14, 0]);
		P2(tor(0.24, 0.065).rotateX(PI / 2), RED, [0.62, 0.17, 0.3], [1.35, 1, 0.9], [0, -0.4, 0]);
		P2(tor(0.24, 0.065).rotateX(PI / 2), RED, [0.62, 0.21, -0.3], [1.35, 1, 0.9], [0, 0.4, 0]);
		lie(0.9, 0.45, 0.02, 0.05);
	},
	// sweet, sweet intellisense: a sweet in its wrapper
	candy: () => {
		P2(sweep([[-0.5, 0.3, 0], [0.5, 0.3, 0]], (t: number) => 0.32 * Math.pow(Math.sin(PI * (0.08 + t * 0.84)), 0.5), 60, 28), MID);
		for (const x of [-0.22, 0.02, 0.26]) P2(tor(0.315, 0.035), RED, [x, 0.3, 0], 1, [0, PI / 2 - 0.35, 0]);
		for (const s of [-1, 1]) P2(new THREE.ConeGeometry(0.34, 0.46, 9, 4, true), PALE, [s * 0.74, 0.3, 0], [1, 1, 0.55], [0, 0, s * PI / 2]);
		lie(0.9, 0.4, -0.12, 0.05);
	},
	// trying golang, to be woken for class: an alarm clock
	alarm: () => {
		P2(cyl(0.6, 0.34), MID, [0, 0.72, -0.16], 1, [PI / 2, 0, 0]);
		P2(cyl(0.52, 0.04), WHITE, [0, 0.72, 0.17], 1, [PI / 2, 0, 0]);
		P2(rbox(0.06, 0.36, 0.04, 0.02), DK, [0, 0.88, 0.24], 1, [0, 0, 0.1]);
		P2(rbox(0.06, 0.28, 0.04, 0.02), RED, [0.12, 0.72, 0.24], 1, [0, 0, -1.3]);
		for (const x of [-1, 1]) {
			P2(new THREE.SphereGeometry(0.24, 30, 20, 0, PI * 2, 0, PI / 2), DK, [x * 0.36, 1.2, 0], 1, [0, 0, -x * 0.55]);
			rod([[x * 0.32, 0.26, 0], [x * 0.46, 0.05, 0.04]], 0.07, DK, 8);
		}
		ball(0.08, RED, [0, 1.42, 0]);
		lie(0.76, 0.4, -0.25, 0.1);
	},
	// smaller every time: nesting dolls
	dolls: () => {
		for (const [x, z, k, m] of [[-0.78, -0.1, 1.0, MID], [-0.02, 0.05, 0.72, PALE], [0.5, 0.18, 0.5, MID], [0.88, 0.28, 0.32, RED]] as any[]) {
			P2(lathe([[0, 0], [0.34, 0], [0.45, 0.12], [0.48, 0.4], [0.42, 0.66], [0.3, 0.8], [0.32, 0.95], [0.3, 1.12], [0.18, 1.26], [0, 1.3]], 44), m, [x, 0, z], k);
			P2(tor(0.475, 0.035).rotateX(PI / 2), DK, [x, 0.42 * k, z], k);
			ball(0.2, WHITE, [x, 0.98 * k, z + 0.17 * k], [k, k, k * 0.8]);
		}
		lie(0.82, 0.1, -0.15, 0);
	},
	// unbloating traverse: a balloon, let go of
	balloon: () => {
		P2(lathe([[0, 0.02], [0.1, 0.06], [0.34, 0.3], [0.56, 0.66], [0.6, 0.94], [0.48, 1.24], [0.24, 1.42], [0, 1.46]], 48), RED, [-0.55, 0.6, 0.1], 1, [0.1, 0, -PI / 2 + 0.06]);
		P2(new THREE.ConeGeometry(0.13, 0.16, 16), RED, [-0.6, 0.6, 0.1], 1, [0, 0, -PI / 2]);
		rod([[-0.66, 0.6, 0.1], [-0.85, 0.3, 0.14], [-0.95, 0.05, 0.3], [-0.6, 0.04, 0.6], [-0.2, 0.04, 0.5], [0.1, 0.04, 0.75], [0.4, 0.04, 0.7]], 0.028, DK, 120);
		lie(0.82, 0.25, -0.15, -0.05);
	},
	// 16,384 bundles: fourteen switches, five of them on
	switches: () => {
		P2(rbox(2.2, 0.2, 0.95, 0.07), MID, [0, 0.1, 0]);
		for (let i = 0; i < 14; i++) {
			const x = -0.9 + (i % 7) * 0.3;
			const z = i < 7 ? -0.22 : 0.22;
			const on = [6, 8, 9, 11, 13].includes(i);
			P2(rbox(0.16, 0.05, 0.28, 0.02), DK, [x, 0.22, z]);
			P2(sweep([[x, 0.24, z], [x, 0.44, z + (on ? -0.12 : 0.12)]], (t: number) => 0.035 + t * 0.02, 10, 12), on ? RED : PALE);
		}
		lie(0.82, 0.35, -0.15, 0.05);
	},
	// persistence: a jar, shut
	jar: () => {
		P2(lathe([[0, 0], [0.46, 0.01], [0.5, 0.08], [0.5, 0.78], [0.4, 0.9], [0.38, 0.96], [0, 0.96]], 48), PALE, [0, 0, 0]);
		P2(cyl(0.43, 0.22), DK, [0, 0.94, 0]);
		for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; P2(rbox(0.03, 0.17, 0.03, 0.012), DK, [Math.cos(a) * 0.43, 1.05, Math.sin(a) * 0.43]); }
		P2(new THREE.CylinderGeometry(0.53, 0.53, 0.38, 40, 1, false, -0.75, 1.5), RED, [0, 0.45, 0]);
		lie(0.84, 0.5, -0.25, 0.15);
	},
	// playwright to vitest, and shaking the mouse: a mouse
	mouse: () => {
		P2(new THREE.SphereGeometry(1, 48, 32, 0, PI * 2, 0, PI / 2), PALE, [0, 0.02, 0.1], [0.5, 0.42, 0.78]);
		P2(cyl(0.5, 0.06), MID, [0, 0, 0.1], [1.02, 1, 1.58]);
		P2(rbox(0.03, 0.3, 0.6, 0.012), DK, [0, 0.3, -0.36], 1, [0.42, 0, 0]);
		P2(tor(0.09, 0.045), RED, [0, 0.4, -0.28], 1, [0, PI / 2, 0]);
		rod([[0, 0.1, -0.66], [0.02, 0.06, -0.95], [0.35, 0.05, -1.1], [0.75, 0.05, -0.8], [0.7, 0.05, -0.4], [1.0, 0.05, -0.1]], 0.04, DK, 90);
		lie(0.86, 0.5, -0.2, 0.25);
	},
	// neotraverse 1.0, a la carte: a cloche on its plate
	cloche: () => {
		P2(lathe([[0, 0], [0.7, 0.01], [1.02, 0.08], [1.04, 0.12], [0.72, 0.06], [0, 0.06]], 60), MID);
		P2(new THREE.SphereGeometry(0.74, 48, 32, 0, PI * 2, 0, PI / 2), PALE, [0, 0.1, 0], [1, 0.86, 1]);
		P2(tor(0.74, 0.04).rotateX(PI / 2), MID, [0, 0.12, 0]);
		P2(cyl(0.05, 0.12), DK, [0, 0.72, 0]);
		ball(0.11, RED, [0, 0.88, 0]);
		lie(0.84, 0, -0.2, 0.1);
	},
} as Record<string, () => void>;
