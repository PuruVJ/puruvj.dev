export type Line = { c: ' ' | '+' | '-'; text: string };

/** a plain line diff (longest common run of lines) */
export function diff(from: string, to: string): Line[] {
	const a = from.split('\n');
	const b = to.split('\n');
	const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
	for (let i = a.length; i--; ) for (let j = b.length; j--; ) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
	const out: Line[] = [];
	let i = 0;
	let j = 0;
	while (i < a.length || j < b.length) {
		if (i < a.length && j < b.length && a[i] === b[j]) out.push({ c: ' ', text: a[i] }), i++, j++;
		else if (j >= b.length || (i < a.length && t[i + 1][j] >= t[i][j + 1])) out.push({ c: '-', text: a[i++] });
		else out.push({ c: '+', text: b[j++] });
	}
	return out;
}
