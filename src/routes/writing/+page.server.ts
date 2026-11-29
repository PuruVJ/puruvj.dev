import { posts } from '#lib/content.server.ts';

export const load = async () => {
	const all = await posts();
	const years = new Map<string, typeof all>();
	for (const p of all.filter((p) => !p.archived)) {
		const y = p.date.slice(0, 4);
		years.set(y, [...(years.get(y) ?? []), p]);
	}
	return { count: all.length, years: [...years], archived: all.filter((p) => p.archived), minutes: all.reduce((n, p) => n + p.minutes, 0), first: all.at(-1)!.date };
};
