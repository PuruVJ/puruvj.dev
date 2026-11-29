// open graph cards, drawn at build time: the site's own block grid, fonts and ink, at 1200×630.
// satori lays out a small tree of flex boxes into svg; resvg turns the svg into a png.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { terrain, body, sky, STILL, VW, VH } from '../home/mountain.ts';

const W = 1200;
const H = 630;
const PAPER = '#f4f3ef';
const INK = '#0d0d0c';
const INK2 = '#4a4a47';
const INK3 = '#686760';

const font = (f: string) => readFileSync(resolve('src/lib/og/fonts', f));
let fonts: Parameters<typeof satori>[1]['fonts'] | undefined;
const load_fonts = () =>
	(fonts ??= [
		{ name: 'display', data: font('instrument-display.ttf'), weight: 600, style: 'normal' },
		{ name: 'sans', data: font('instrument-text.ttf'), weight: 400, style: 'normal' },
		{ name: 'sans', data: font('instrument-text-medium.ttf'), weight: 500, style: 'normal' },
		{ name: 'mono', data: font('plex-mono-400.ttf'), weight: 400, style: 'normal' },
		{ name: 'mono', data: font('plex-mono-600.ttf'), weight: 600, style: 'normal' },
	]);

let photo: string | undefined;
const me = () =>
	(photo ??= `data:image/jpeg;base64,${readFileSync(resolve('src/lib/home/puru.jpg')).toString('base64')}`);

type Node = {
	type: string;
	props: Record<string, unknown> & { style?: Record<string, unknown>; children?: unknown };
};
const el = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
	type,
	props: {
		style: { display: 'flex', ...style },
		children: children.length === 1 ? children[0] : children,
	},
});
const text = (style: Record<string, unknown>, s: string) => el('div', style, s);

/** the fonts are latin only: emoji and other symbols would draw as boxes, so they go */
const clean = (s: string) =>
	s
		.replace(/[^\p{Script=Latin}\p{N}\p{P}\p{Zs}+=<>|~^$`×→↗–—'’"“”…]/gu, '')
		.replace(/\s+/g, ' ')
		.trim()
		.toLowerCase();

/** the home page's oil-painted mountain, in its daylight colours. the page sets these from css;
 *  a png has no css, so the tones are written straight onto the filters. */
const OIL_TONES: Record<string, string> = {
	back: 'rgb(228 227 224)',
	lit: 'rgb(217 216 213)',
	shade: 'rgb(184 183 180)',
	snow: 'rgb(250 249 246)',
	sun: 'rgb(218 217 214)',
	moon: 'rgb(174 173 170)',
};
function oil_mountain() {
	const s0 = sky(STILL);
	const svg = `${terrain()}<g transform="translate(${s0.x.toFixed(1)} ${s0.y.toFixed(1)})">${body('sun')}</g>`;
	return svg
		.replace(/class="tone-(\w+)"/g, (_, k: string) => `flood-color="${OIL_TONES[k]}"`)
		.replace(/class="sheen"/g, 'lighting-color="#fff"');
}
/** satori can't draw svg filters, so it lays out a stand-in box of this colour, and the painting
 *  is swapped into the svg in its place before resvg (which can) renders the png */
const OIL_SLOT = '#010203';
const hills = (w: number, h: number) =>
	el('div', {
		position: 'absolute',
		right: 0,
		bottom: 0,
		width: w,
		height: h,
		backgroundColor: OIL_SLOT,
	});
function paint_in(svg: string) {
	return svg.replace(
		new RegExp(`<rect([^>]*)fill="${OIL_SLOT}"([^>]*)/>`),
		(_, a: string, b: string) => {
			const at = (k: string) => new RegExp(`\\b${k}="([^"]+)"`).exec(a + b)?.[1] ?? '0';
			return `<svg x="${at('x')}" y="${at('y')}" width="${at('width')}" height="${at('height')}" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMaxYMax meet" overflow="hidden">${oil_mountain()}</svg>`;
		},
	);
}

/** behind a post's card, drawn once: the range in oil, faint, along the foot, in paper with a grain, and
 *  a little warm light low on the right, as on the site's pages */
let ground: Promise<string> | undefined;
const GW = W - 34;
const GH = H - 34;
const ground_of = () =>
	(ground ??= (async () => {
		const oil = (w: number) =>
			Buffer.from(
				new Resvg(
					`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round((w * VH) / VW)}" viewBox="0 0 ${VW} ${VH}">${terrain()
						.replace(/class="tone-(\w+)"/g, (_, k: string) => `flood-color="${OIL_TONES[k]}"`)
						.replace(/class="sheen"/g, 'lighting-color="#fff"')}</svg>`,
				)
					.render()
					.asPng(),
			);
		// faint: the painting's own alpha, turned down. what is above the card is cut off
		const faint = async (w: number, left: number, cw: number, o: number, flop = false) => {
			const b = sharp(oil(w)).ensureAlpha().linear([1, 1, 1, o], [0, 0, 0, 0]);
			const png = await (flop ? b.flop() : b).png().toBuffer();
			const m = await sharp(png).metadata();
			const h = Math.min(GH, m.height!);
			const cut = Math.min(cw, m.width! - left);
			return { input: await sharp(png).extract({ left, top: m.height! - h, width: cut, height: h }).png().toBuffer(), w: cut, h };
		};
		const near = await faint(1000, 0, 860, 0.42);
		const far = await faint(760, 140, 620, 0.2, true);
		const warm = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${GW}" height="${GH}"><defs><radialGradient id="w" cx="0.8" cy="1.05" r="0.8"><stop offset="0" stop-color="#f0965a" stop-opacity="0.42"/><stop offset="1" stop-color="#f0965a" stop-opacity="0"/></radialGradient></defs><rect width="${GW}" height="${GH}" fill="url(#w)"/></svg>`);
		// the dry brush of the site's header, in its corner
		const dry = await sharp(resolve('static/paint/dry.jpg')).resize({ width: 620, height: 190, fit: 'cover' }).greyscale().raw().toBuffer();
		const ink = Buffer.alloc(620 * 190 * 4);
		for (let y = 0; y < 190; y++)
			for (let x = 0; x < 620; x++) {
				const v = dry[y * 620 + x] / 255;
				const edge = Math.max(0, x / 620 - y / 190);
				ink.set([13, 13, 12, Math.round(255 * 0.2 * Math.max(0, 1 - v) * Math.min(1, edge * 1.6))], (y * 620 + x) * 4);
			}
		const brush = await sharp(ink, { raw: { width: 620, height: 190, channels: 4 } }).png().toBuffer();
		const grain = await sharp({ create: { width: GW, height: GH, channels: 3, background: '#808080', noise: { type: 'gaussian', mean: 128, sigma: 17 } } }).greyscale().toColourspace('srgb').png().toBuffer();
		const base = await sharp({ create: { width: GW, height: GH, channels: 3, background: PAPER } })
			.composite([
				{ input: far.input, left: 0, top: GH - far.h },
				{ input: near.input, left: GW - near.w, top: GH - near.h },
				{ input: warm, blend: 'multiply' },
				{ input: brush, left: GW - 620, top: 0 },
			])
			.png()
			.toBuffer();
		const out = await sharp(base).composite([{ input: grain, blend: 'soft-light' }]).toColourspace('srgb').png().toBuffer();
		return `data:image/png;base64,${out.toString('base64')}`;
	})());

/** a description, cut at a word to about three lines */
const short_sub = (s: string, max = 150) =>
	s.length <= max ? s : s.slice(0, s.lastIndexOf(' ', max)).replace(/[,.;:]$/, '') + '…';

export type Plan = { w: number; h: number; x: number; y: number; title: number; text: number; sub: number; top?: boolean };
const PLAN: Plan = { w: 330, h: 260, x: 800, y: 310, title: 116, text: 1060, sub: 640, top: true };
export type Card = {
	/** the mono label at the top left: "01  puruvj.dev", "writing · 2026.06.05" */
	kicker: string;
	/** right side of the label row */
	aside?: string;
	title: string;
	sub?: string;
	/** the home card: photo after the first word of the title, and the mountain behind */
	home?: boolean;
	/** the oil-painted mountain behind, without the home card's photo */
	oil?: boolean;
	/** the post's clay object: a file in static/clay/props */
	toy?: string;
	/** how the object and the words share the card */
	plan?: Plan;
	/** long titles step down a size */
	size?: number;
};

/** the object, by day, in its own colours: the first frame of its strip, without the empty room round it */
async function toy_of(name: string, TOY: Plan) {
	const frame = await sharp(resolve(`static/clay/props/${name}.webp`)).extract({ left: 0, top: 0, width: 504, height: 414 }).png().toBuffer();
	const { data, info } = await sharp(await sharp(frame).trim({ threshold: 8 }).toBuffer())
		.resize({ width: TOY.w, height: TOY.h, fit: 'inside', kernel: 'lanczos3' })
		.sharpen({ sigma: 0.8 })
		.png()
		.toBuffer({ resolveWithObject: true });
	return { src: `data:image/png;base64,${data.toString('base64')}`, width: info.width, height: info.height };
}

export async function render(c: Card): Promise<Buffer> {
	const P = c.plan ?? PLAN;
	const toy = c.toy ? await toy_of(c.toy, P) : null;
	const title = clean(c.title.replaceAll('`', ''));
	const size = c.size ?? (toy ? Math.round(P.title * (title.length > 56 ? 0.72 : title.length > 34 ? 0.84 : 1)) : title.length > 70 ? 64 : title.length > 42 ? 78 : 104);
	const words = title.split(' ');

	const head = el(
		'div',
		{
			flex: 1,
			justifyContent: 'space-between',
			fontFamily: 'mono',
			fontSize: 20,
			color: INK3,
			letterSpacing: '0.02em',
		},
		text({}, c.kicker),
		c.aside ? text({}, c.aside) : el('div', {}),
	);

	const name = c.home
		? el(
				'div',
				{
					flexDirection: 'column',
					fontFamily: 'display',
					fontSize: 128,
					lineHeight: 0.86,
					letterSpacing: '-0.045em',
					color: INK,
				},
				el('div', { alignItems: 'flex-end' }, text({}, words[0]), {
					type: 'img',
					props: {
						src: me(),
						width: 90,
						height: 90,
						style: {
							marginLeft: 20,
							marginBottom: 10,
							border: `2px solid ${INK}`,
							objectFit: 'cover',
						},
					},
				}),
				text({}, words.slice(1).join(' ')),
			)
		: text(
				{
					fontFamily: 'display',
					fontSize: size,
					lineHeight: 0.94,
					letterSpacing: '-0.04em',
					color: INK,
					maxWidth: toy ? P.text : 980,
				},
				title,
			);

	const main = el(
		'div',
		{
			flexDirection: 'column',
			flex: 1,
			background: PAPER,
			padding: '40px 48px 44px',
			position: 'relative',
			overflow: 'hidden',
			minHeight: 0,
		},
		// the hills come first and everything after sits on top of them
		...(c.home || c.oil ? [hills(720, 540)] : []),
		...(toy
			? [{ type: 'img', props: { src: await ground_of(), width: GW, height: GH, style: { position: 'absolute', left: 0, top: 0 } } }, { type: 'img', props: { src: toy.src, width: toy.width, height: toy.height, style: { position: 'absolute', left: P.x + (P.w - toy.width) / 2, top: P.y + (P.h - toy.height) / 2 } } }]
			: []),
		el('div', { position: 'relative' }, head),
		el(
			'div',
			{ flexDirection: 'column', marginTop: P.top && toy ? 34 : 'auto', position: 'relative' },
			name,
			c.sub
				? text(
						{
							marginTop: 26,
							fontFamily: 'sans',
							fontSize: 27,
							lineHeight: 1.3,
							color: INK2,
							maxWidth: c.home || c.oil ? 520 : toy ? P.sub : 820,
							letterSpacing: '-0.01em',
						},
						short_sub(clean(c.sub.replaceAll('`', '')), toy ? 112 : 150),
					)
				: el('div', {}),
		),
	);

	// the sheet: ink showing through 1px gaps between paper blocks, like the site's grid
	const tree = el(
		'div',
		{ width: W, height: H, background: PAPER, padding: 16 },
		el(
			'div',
			{ width: W - 32, height: H - 32, background: INK, gap: 1, padding: 1, overflow: 'hidden' },
			main,
		),
	);

	const svg = await satori(tree as never, { width: W, height: H, fonts: load_fonts() });
	return new Resvg(c.home || c.oil ? paint_in(svg) : svg, { fitTo: { mode: 'width', value: W } })
		.render()
		.asPng();
}
