import { THREE, P2, PALE, MID, DK, RED, W, cyl, rbox } from './kit.ts';

const stone = (x: number, z: number, w: number, h: number, d: number, m: any, r: number) => P2(new THREE.SphereGeometry(1, 48, 32), m, [x, h * 0.92, z], [w, h, d], [0.02, r, 0.03]);

export default {
	// three, each smaller than the one before it
	stones: () => {
		stone(-0.55, -0.1, 0.6, 0.3, 0.48, MID, 0.4);
		stone(0.42, 0.22, 0.36, 0.2, 0.3, PALE, -0.5);
		stone(1.0, -0.02, 0.18, 0.12, 0.16, DK, 0.9);
	},
	// a house of slabs: six small things, the few they stand on, and the one under everything (the preact post)
	house: () => {
		W.userData.shadow = 0.5;
		W.userData.key = [-5.5, 10.5, -1.5];
		const slab = (x: number, y: number, w: number, h: number, d: number, m: any, r = 0) => P2(rbox(w, h, d, 0.09), m, [x, y + h / 2, 0], 1, [0, r, 0.012]);
		slab(0, 0, 2.3, 0.34, 0.95, DK, 0.02);
		slab(-0.04, 0.34, 1.6, 0.32, 0.84, MID, -0.05);
		slab(-0.46, 0.66, 0.66, 0.3, 0.7, PALE, 0.07);
		slab(0.36, 0.66, 0.72, 0.3, 0.7, PALE, -0.06);
		for (const [x, y, h] of [[-0.98, 0.33, 0.5], [-0.62, 0.95, 0.26], [-0.3, 0.95, 0.42], [0.2, 0.95, 0.34], [0.52, 0.95, 0.22], [0.98, 0.33, 0.72]]) P2(cyl(0.125, h, 0.11), RED, [x, y, 0.04], 1, [0.02, 0, 0.03]);
		W.rotation.y = 0.32;
		W.scale.setScalar(0.82);
		W.position.set(-0.3, 0, -0.1);
	},
} as Record<string, () => void>;
