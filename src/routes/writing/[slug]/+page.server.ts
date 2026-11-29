import { post_page } from '#lib/stories/post.server.ts';

export const load = ({ params }) => post_page(params, false);
