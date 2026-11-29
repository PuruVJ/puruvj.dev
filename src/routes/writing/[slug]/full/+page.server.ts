import { error } from '@sveltejs/kit';
import { story_refs } from '#lib/stories/story.server.ts';
import { post_page } from '#lib/stories/post.server.ts';

// the whole post, word for word, for the ones whose page is a story
export const entries = async () => (await story_refs()).map((r) => ({ slug: r.slug }));
export const load = async ({ params }) => {
	if (!(await story_refs()).some((r) => r.slug === params.slug)) error(404, 'no such page');
	return post_page(params, true);
};
