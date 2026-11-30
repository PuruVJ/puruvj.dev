// the page's side of shoot.mjs: every prop, in daylight and in a dark room with one warm lamp, 4 frames of boil
import { THREE, scene, ren, key, table, reset, G, W } from './kit.ts';
import { sets } from './sets.gen.ts';
const all: Record<string, () => void> = Object.assign({}, ...sets);
const hemi = scene.children.find((c: any) => c.isHemisphereLight) as any;
(window as any).keys = Object.keys(all);
(window as any).snap = (k: string, night: boolean, f: number) => {
	reset();
	all[k]();
	// the first props say nothing about how they lie: the same light and the same room round them
	if (W.userData.shadow == null) {
		W.userData = { shadow: 0.5, key: [-6.5, 8, -2.4], nb: 0.02 };
		W.scale.multiplyScalar(0.8);
		W.position.x -= 0.18;
	}
	hemi.intensity = night ? 0.28 : 1.8;
	hemi.color.set(night ? '#5a6478' : '#f6f5f1');
	hemi.groundColor.set(night ? '#0c0b0a' : '#8f8d86');
	key.color.set(night ? '#ffb469' : '#fff4e8');
	key.intensity = night ? 330 : 400;
	(table.material as any).opacity = night ? 0.5 : (W.userData.shadow ?? 0.26);
	key.position.set(...((W.userData.key ?? [-5, 10.5, 4.5]) as [number, number, number]));
	key.shadow.bias = W.userData.nb ? -0.0002 : -0.002;
	key.shadow.radius = W.userData.nb ? 4 : 8;
	key.shadow.normalBias = W.userData.nb ?? 0.09;
	G.uBoilOff.value.set(f * 2.3, f * 3.1, f * 1.7);
	G.uBoilPhase.value = f * 1.9;
	G.uBoilAmp.value = 0.004;
	ren.setSize(504, 414, false);
	const s = 1.22;
	const c = new THREE.OrthographicCamera((-s * 504) / 414, (s * 504) / 414, s, -s, 0.1, 60);
	c.position.set(0.1, 10, 9.4);
	c.lookAt(0.1, 0.36, 0);
	ren.render(scene, c);
	return ren.domElement.toDataURL('image/png');
};
