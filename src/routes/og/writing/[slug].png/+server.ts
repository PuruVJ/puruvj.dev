import { error } from '@sveltejs/kit';
import { render } from '#lib/og/card.ts';
import { posts } from '#lib/content.server.ts';

export const prerender = true;
export const entries = async () => (await posts()).map((p) => ({ slug: p.slug }));

// the object on the post's page. an archived post has no page of its own, so it is given one here
const designs = import.meta.glob('../../../../content/blog/*/+{design.css,cut.svx}', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const toys = new Map(Object.entries(designs).map(([k, v]) => [k.split('/').at(-2)!.slice(11), /clay\(([\w-]+)\)|<Prop name="([^"]+)"/.exec(v)?.slice(1).find(Boolean)]));
toys.set('whats-up-with-neodrag-v3', 'magnet').set('neodrag-v3-alpha', 'reel').set('aibind', 'bulb').set('get-free-github-pro-and-perks', 'stones');

const dotted = (d: string) => d.replaceAll('-', '.');

export const GET = async ({ params }) => {
	const p = (await posts()).find((x) => x.slug === params.slug);
	if (!p) error(404);
	const png = await render({
		kicker: `puruvj.dev / writing`,
		aside: `${dotted(p.date)} · ${p.minutes} min`,
		title: p.title,
		sub: p.description,
		toy: toys.get(p.slug),
	});
	return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
