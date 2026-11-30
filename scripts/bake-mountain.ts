// bakes the home page's mountain (src/lib/home/mountain.ts) to one picture per hour, for phones and
// tablets. run it after a change to the painting:
//   PLAYWRIGHT=/path/to/playwright/index.mjs node scripts/bake-mountain.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { terrain } from '../src/lib/home/mountain.ts';

// the same tones as Mountain.svelte
const LOOKS: Record<string, string> = {
	sunrise: '--oil-back: rgb(212 218 227); --oil-lit: rgb(234 208 188); --oil-shade: rgb(162 172 188); --oil-snow: rgb(253 238 222); --oil-sheen: #fff3e4;',
	light: '--oil-back: rgb(228 227 224); --oil-lit: rgb(217 216 213); --oil-shade: rgb(184 183 180); --oil-snow: rgb(250 249 246); --oil-sheen: #fff;',
	sunset: '--oil-back: rgb(46 26 29); --oil-lit: rgb(112 47 39); --oil-shade: rgb(39 22 27); --oil-snow: rgb(198 112 92); --oil-sheen: #b0604f;',
	dark: '--oil-back: rgb(29 28 25); --oil-lit: rgb(50 49 46); --oil-shade: rgb(33 32 29); --oil-snow: rgb(111 110 107); --oil-sheen: #555;',
};
const OUT = new URL('../src/lib/home/range/', import.meta.url);
mkdirSync(OUT, { recursive: true });
// the painting's box is 640 by 300, as high as the mountain's box is: [name, css height, pixels per css px]
const SIZES: [string, number, number][] = [
	['phone', 230, 3],
	['tablet', 340, 2],
];
const { webkit } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const b = await webkit.launch();
for (const [size, h, dpr] of SIZES) {
	const w = Math.round((h * 640) / 300);
	const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
	for (const [name, tones] of Object.entries(LOOKS)) {
		await p.setContent(`<style>
			html, body { margin: 0; background: transparent } svg { display: block; ${tones} }
			.tone-back { flood-color: var(--oil-back) } .tone-lit { flood-color: var(--oil-lit) }
			.tone-shade { flood-color: var(--oil-shade) } .tone-snow { flood-color: var(--oil-snow) }
			.sheen { lighting-color: var(--oil-sheen) }
		</style><svg viewBox="-240 0 640 300" width="${w}" height="${h}" preserveAspectRatio="none">${terrain()}</svg>`);
		await p.waitForTimeout(600);
		const png = await p.screenshot({ omitBackground: true, scale: 'device' });
		writeFileSync(new URL(`${name}-${size}.avif`, OUT), await sharp(png).avif({ quality: 60, effort: 7 }).toBuffer());
	}
	await p.close();
}
await b.close();
