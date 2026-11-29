import { error } from '@sveltejs/kit';
import { designed } from '#lib/story/designs.server.ts';
import { post_page } from '#lib/story/post.server.ts';

// the whole post, word for word, for the ones that have a designed page
export const entries = () => [...designed].map((slug) => ({ slug }));
export const load = ({ params }) => {
	if (!designed.has(params.slug)) error(404, 'no such page');
	return post_page(params, true);
};
