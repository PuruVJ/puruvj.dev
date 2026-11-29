import { error } from '@sveltejs/kit';
import { puru, posts } from '#lib/content.server.ts';
import { SERIES } from '#lib/series.ts';
import { story } from './story.server.ts';
import { design as design_of } from '../story/designs.server.ts';

/** everything a post's page shows: its story when it has one, or (`full`) the whole post */
export async function post_page(params: { slug: string }, full: boolean) {
	const st = full ? null : await story(params.slug);
	const design = await design_of(params.slug);
	const has_story = full ? !!(await story(params.slug)) : !!st;
	const view = await puru.page<{ title: string; description: string; series?: keyof typeof SERIES }>(
		`writing/${params.slug}`,
	);
	if (!view) error(404, 'no such post');
	const all = await posts();
	const me = all.find((p) => p.slug === params.slug)!;
	const series = me.series
		? all
				.filter((p) => p.series === me.series)
				.reverse()
				.map((p) => ({ slug: p.slug, title: p.title.replaceAll('`', '') }))
		: [];
	const n = all.length - all.indexOf(me);
	const link = (r?: { href: string; title: string }) => (r ? { href: r.href, title: r.title.replaceAll('`', '') } : null);
	return {
		slug: params.slug,
		n,
		title: view.entry.data.title,
		description: view.entry.data.description,
		date: me.date,
		edit: `https://github.com/puruvj/puruvj.dev/edit/main/src/content/blog/${me.date}-${params.slug}/+doc.svx`,
		minutes: me.minutes,
		series: me.series && series.length > 1 ? { name: SERIES[me.series], posts: series } : null,
		headings: st ? [] : view.headings.filter((h) => h.depth <= 3),
		prev: link(view.trail.prev),
		next: link(view.trail.next),
		story: !!st,
		has_story: has_story || !!design,
		design: full ? null : await design,
		props: st?.props ?? [],
		glance: st?.glance ?? [],
		body: await (st ? st.entry.body : view.entry.body),
	};
}
