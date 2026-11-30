import { content, markdown } from '@ogygia/content';
import * as v from 'valibot';

const slug_of = (key: string) => key.split('/').at(-2)!.slice(11);
const map = import.meta.glob('../../content/blog/*/+cut.svx');

/** the posts that have a design: a `+cut.svx` beside their `+doc.svx` */
export const designed = new Set(Object.keys(map).map(slug_of));
const designs = content({
	loader: markdown(map, { id: slug_of }),
	// what the design is about, and what must not be broken in it: for whoever changes it next
	schema: v.object({ idea: v.string(), rule: v.string() }),
});

export async function design(slug: string) {
	return designed.has(slug) ? (await designs.get(slug))!.body : null;
}
