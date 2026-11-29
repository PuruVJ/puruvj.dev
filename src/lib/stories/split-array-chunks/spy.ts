/** an array that writes down every splice made to it */
export class Spy extends Array {
	log: { took: string; left: string }[] | null = null;
	splice(...a: any[]) {
		const took = [...(Array.prototype.splice.apply(this, a as any) as any)];
		this.log?.push({ took: fmt(took), left: fmt([...this]) });
		return took;
	}
	static get [Symbol.species]() {
		return Array;
	}
}
export const fmt = (a: unknown[]) => '[' + a.join(', ') + ']';
