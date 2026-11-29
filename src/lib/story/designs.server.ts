import { content, markdown } from '@ogygia/content';
import * as v from 'valibot';

const slug_of = (key: string) => key.split('/').at(-2)!.slice(11);

/** a post with a design is the whole post, set by its `+design.css`. a post may have a page all of its own instead,
 *  a `+cut.svx`, for what a stylesheet can not do */
export const designs = new Map(
	Object.entries(import.meta.glob('../../content/blog/*/+design.css', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>).map(([k, css]) => [slug_of(k), css]),
);
const own = import.meta.glob('../../content/blog/*/+cut.svx');
const page = import.meta.glob('./page.svx');
const map = { ...own } as Record<string, () => Promise<unknown>>;
for (const slug of designs.keys()) map[`x/0000-00-00-${slug}/+design`] = page['./page.svx'];

export const designed = new Set(Object.keys(map).map(slug_of));
const pages = content({ loader: markdown(map as never, { id: slug_of }), schema: v.looseObject({}) });

export async function design(slug: string) {
	return designed.has(slug) ? (await pages.get(slug))!.body : null;
}
