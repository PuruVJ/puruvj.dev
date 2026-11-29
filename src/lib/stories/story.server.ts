import { stories } from '#lib/content.server.ts';

/** every story, by its post's slug (its folder's name) */
export async function story_refs() {
	const refs = await stories.refs();
	return refs.map((r) => ({ slug: r.filePath!.split('/').at(-2)!, id: r.id, data: r.data }));
}

/** a post's story, if it has one */
export async function story(slug: string) {
	const ref = (await story_refs()).find((r) => r.slug === slug);
	if (!ref) return null;
	return { props: ref.data.props, glance: ref.data.glance, entry: (await stories.get(ref.id))! };
}
