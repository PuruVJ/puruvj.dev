import { post_page } from '#lib/story/post.server.ts';

export const load = ({ params }) => post_page(params, false);
