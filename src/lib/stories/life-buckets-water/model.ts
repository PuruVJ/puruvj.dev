// the post's rules, as a model. every bucket leaks. the water goes to the first k that are not full yet; a full
// one only needs its leak made up. each one filled adds to the tap (a little less each time). dry for too long: gone.
export type Knobs = { k: number; leak: number; supply: number; bonus: number; dry: number };
export const N = 12;
export const STEPS = 220;
export function run({ k, leak, supply, bonus, dry: max }: Knobs) {
	const L = Array.from({ length: N }, (_, i) => 0.08 + (((i * 7) % 12) / 44) * 0.95);
	const H: (number | null)[][] = L.map(() => []);
	const dry = L.map(() => 0);
	const gone = L.map(() => false);
	const won = L.map(() => 0);
	const sup: number[] = [];
	let S = supply;
	let n = 0;
	for (let t = 0; t < STEPS; t++) {
		let w = S;
		for (let i = 0; i < N; i++) if (!gone[i]) L[i] = Math.max(0, L[i] - leak);
		for (let i = 0; i < N; i++)
			if (won[i] && !gone[i]) {
				const u = Math.min(w, 1 - L[i]);
				L[i] += u;
				w -= u;
			}
		const alive = [...L.keys()].filter((i) => !gone[i]);
		const open = alive.slice(0, k).filter((i) => !won[i]);
		const to = open.length ? open : alive.filter((i) => !won[i]);
		for (const i of to) L[i] = Math.min(open.length ? 1 : 0.95, L[i] + w / to.length);
		for (let i = 0; i < N; i++) {
			if (!won[i] && L[i] >= 0.999) {
				won[i] = t + 1;
				S += bonus * 0.6 ** n++;
			}
			dry[i] = L[i] < 0.01 ? dry[i] + 1 : 0;
			const was = gone[i];
			if (dry[i] > max) gone[i] = true;
			H[i].push(was ? null : L[i]);
		}
		sup.push(S);
	}
	const full = won.filter((w, i) => w && !gone[i]).length;
	const lost = gone.filter(Boolean).length;
	const first = won.filter(Boolean).sort((a, b) => a - b)[0];
	return { H, won, sup, full, lost, wet: N - full - lost, first };
}
