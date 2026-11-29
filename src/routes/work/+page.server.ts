import { work, projects } from '#lib/content.server.ts';
import { read_stats } from '#lib/stats/source.server.ts';
import { project_numbers } from '#lib/project-stats.ts';

export const load = async () => {
	const [list, stats] = await Promise.all([projects(), read_stats()]);
	// here macos web comes first; everywhere else the order is the folders'
	const order = [...list].sort((a, b) => +(b.slug === 'macos-web') - +(a.slug === 'macos-web'));
	const items = await Promise.all(
		order.map(async (p) => {
			const entry = await work.get(p.slug);
			return {
				...p,
				...project_numbers(p, stats),
				body: entry ? await entry.body : null,
			};
		}),
	);
	return {
		items,
		total: stats?.npm?.total ?? null,
		stars: stats?.github?.stars ?? null,
		fetchedAt: stats?.fetchedAt ?? null,
	};
};
