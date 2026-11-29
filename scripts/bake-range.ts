// bakes the life page's oil range (src/lib/life/range.ts) to one picture per theme. run it after a
// change to the drawing:  PLAYWRIGHT=/path/to/playwright/index.mjs node scripts/bake-range.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { range } from '../src/lib/life/range.ts';

// the same tones as the home page (Mountain.svelte)
const LOOKS: Record<string, string> = {
	sunrise: '--oil-back: rgb(212 218 227); --oil-lit: rgb(234 208 188); --oil-shade: rgb(162 172 188); --oil-snow: rgb(253 238 222); --oil-sheen: #fff3e4;',
	light: '--oil-back: rgb(228 227 224); --oil-lit: rgb(217 216 213); --oil-shade: rgb(184 183 180); --oil-snow: rgb(250 249 246); --oil-sheen: #fff;',
	sunset: '--oil-back: rgb(46 26 29); --oil-lit: rgb(112 47 39); --oil-shade: rgb(39 22 27); --oil-snow: rgb(198 112 92); --oil-sheen: #b0604f;',
	dark: '--oil-back: rgb(29 28 25); --oil-lit: rgb(50 49 46); --oil-shade: rgb(33 32 29); --oil-snow: rgb(111 110 107); --oil-sheen: #555;',
};
const OUT = new URL('../src/lib/life/range/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// the oil's ridges have a size of their own on the screen, so each width is painted for itself, not
// shrunk from a bigger one: [name, the box's css width, pixels per css px]
const SIZES: [string, number, number][] = [
	['phone', 400, 3],
	['tablet', 820, 2],
	['wide', 1440, 2],
];
const { webkit } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const b = await webkit.launch();
for (const [size, w, dpr] of SIZES) {
	const h = Math.round((w * 292) / 1256);
	const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
	for (const [name, tones] of Object.entries(LOOKS)) {
		await p.setContent(`<style>
			html, body { margin: 0; background: transparent } svg { display: block; ${tones} }
			.tone-back { flood-color: var(--oil-back) } .tone-lit { flood-color: var(--oil-lit) }
			.tone-shade { flood-color: var(--oil-shade) } .tone-snow { flood-color: var(--oil-snow) }
			.sheen { lighting-color: var(--oil-sheen) }
		</style><svg viewBox="-24 12 1256 292" width="${w}" height="${h}" preserveAspectRatio="none">${range()}</svg>`);
		await p.waitForTimeout(500);
		const png = await p.screenshot({ omitBackground: true, scale: 'device' });
		writeFileSync(new URL(`${name}-${size}.avif`, OUT), await sharp(png).avif({ quality: 55, effort: 7 }).toBuffer());
	}
	await p.close();
}
await b.close();
