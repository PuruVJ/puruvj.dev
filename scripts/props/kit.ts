// what every prop is made with: the room, the clay, and a few shapes. see scripts/props/README.md
import * as THREE from 'three';
import { clay, part, lathe, sweep, rbox, G, PI } from '../../src/lib/toys/clay.ts';
const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ren.setClearColor(0, 0); ren.shadowMap.enabled = true; ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.02;
const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight('#f6f5f1', '#8f8d86', 1.8));
const key = new THREE.SpotLight('#fff4e8', 400, 50, 0.9, 0.6, 2); key.position.set(-5, 10.5, 4.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.002; key.shadow.normalBias = 0.09; scene.add(key, key.target);
const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-PI / 2), new THREE.ShadowMaterial({ opacity: 0.26 })); g.receiveShadow = true; scene.add(g);
G.uOil.value = 0.35; const O = { lump: 0.014, print: 0.5, bump: 0.03, lumpFreq: 2 };
const PALE = clay('#cfccc4', O), MID = clay('#a19e97', O), DK = clay('#57554f', O), RED = clay('#e4472b', { ...O, lump: 0.008, rough: 0.5 });
export let W = new THREE.Group(); scene.add(W);
const face = (n: string) => { const c = document.createElement('canvas'); c.width = 640; c.height = 200; const x = c.getContext('2d')!; x.fillStyle = '#ffffff'; x.fillRect(0, 0, 640, 200); x.fillStyle = '#171716'; x.font = '400 96px PM, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(/^\d/.test(n) ? 'doTask' + n + '()' : n, 320, 104); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const faces: Record<string, any> = {};
function block(n: string, x: number, z: number, r = 0, s = 1, y = 0) { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = r; q.scale.setScalar(s); part(rbox(1.75, 0.2, 0.62, 0.09), PALE, [0, 0.14, 0], 1, [0, 0, 0], q); faces[n] ??= new THREE.MeshBasicMaterial({ map: face(n), transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true } as any); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5).rotateX(-PI / 2), faces[n]); m.position.y = 0.27; q.add(m); W.add(q); }
function box(x: number, z: number, w: number, d: number, h: number, m: any, r = 0, y = 0) { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = r; const t = 0.13; const P = (a: number, b: number, c: number, p: any) => part(rbox(a, b, c, 0.055), m, p, 1, [0, 0, 0], q); P(w, 0.1, d, [0, 0.05, 0]); P(w, h, t, [0, h / 2, d / 2 - t / 2]); P(w, h, t, [0, h / 2, -d / 2 + t / 2]); P(t, h, d, [w / 2 - t / 2, h / 2, 0]); P(t, h, d, [-w / 2 + t / 2, h / 2, 0]); if (w > 2.3) { faces.st ??= new THREE.MeshBasicMaterial({ map: face('setTimeout'), transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true } as any); const l = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.55), faces.st); l.position.set(-w / 2 + 1.05, h / 2 - 0.02, d / 2 + 0.035); q.add(l); } W.add(q); }
function timer(x: number, z: number, s = 1) { const q = new THREE.Group(); q.position.set(x, 0, z); q.scale.setScalar(s); part(lathe([[0, 0], [0.34, 0], [0.36, 0.06], [0.34, 0.12], [0.26, 0.14], [0.25, 0.28], [0.07, 0.46], [0.25, 0.64], [0.26, 0.8], [0.34, 0.82], [0.36, 0.88], [0.34, 0.94], [0, 0.94]], 40), MID, [0, 0, 0], 1, [0, 0, 0], q); for (const a of [0.6, 2.7, 4.8]) part(sweep([[0, 0.08, 0], [0.01, 0.47, 0], [0, 0.86, 0]], () => 0.032, 12, 8), DK, [Math.cos(a) * 0.31, 0, Math.sin(a) * 0.31], 1, [0, 0, 0], q); W.add(q); }
const thread = (pts: any, r = 0.055, n = 160) => part(sweep(pts, () => r, n, 12), RED, [0, 0, 0], 1, [0, 0, 0], W);
export const P2 = (g: any, m: any, p: any = [0, 0, 0], sc: any = 1, r: any = [0, 0, 0]) => part(g, m, p, sc, r, W);
export const cyl = (r: number, h: number, r2 = r) => lathe([[0, 0], [r * 0.94, 0], [r, 0.03], [r2, h - 0.03], [r2 * 0.94, h], [0, h]], 36);
export const tor = (r: number, t: number, a = PI * 2) => new THREE.TorusGeometry(r, t, 14, 48, a);
export const WHITE = clay('#dedbd3', O);

export const reset = () => { scene.remove(W); W = new THREE.Group(); scene.add(W); };
export { THREE, scene, ren, key, g as table, part, lathe, sweep, rbox, clay, G, PI, PALE, MID, DK, RED, block, box, timer };
