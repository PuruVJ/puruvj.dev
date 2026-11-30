// looks at a story: node scripts/shot-story.mjs <slug> <out.png> [port]. needs PLAYWRIGHT=/path/to/playwright/index.mjs
import sharp from 'sharp';
const { webkit, chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const [slug, out, port = '4919'] = process.argv.slice(2);
const cells = [];
let x = 0;
for (const [B, w, h, cs] of [
	[webkit, 360, 780, 'light'],
	[chromium, 1440, 900, 'dark'],
]) {
	const b = await B.launch();
	const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: cs, hasTouch: w < 500, isMobile: w < 500 });
	const p = await c.newPage();
	p.on('pageerror', (e) => console.log('ERR', B.name(), e.message));
	p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', B.name(), m.text().slice(0, 200)));
	await p.goto(`http://localhost:${port}/writing/${slug}`);
	await p.waitForTimeout(800);
	for (const e of await p.$$('.st-live')) {
		await e.scrollIntoViewIfNeeded();
		await p.waitForTimeout(250);
	}
	const m = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.querySelectorAll('.st-live').length, document.documentElement.scrollHeight]);
	console.log(B.name(), w, 'page width', m[0], m[0] > m[1] ? 'OVERFLOWS' : 'ok', 'panels', m[2], 'height', m[3]);
	await p.evaluate(() => scrollTo(0, 0));
	const im = await p.screenshot({ fullPage: true });
	const meta = await sharp(im).metadata();
	const n = Math.min(4, Math.ceil(meta.height / 2000));
	const H = Math.ceil(meta.height / n);
	for (let i = 0; i < n; i++) {
		const part = await sharp(im).extract({ left: 0, top: i * H, width: meta.width, height: Math.min(H, meta.height - i * H) }).toBuffer();
		const r = await sharp(part).resize({ width: w < 500 ? 300 : 620 }).toBuffer({ resolveWithObject: true });
		cells.push({ input: r.data, left: x, top: 0, h: r.info.height });
		x += r.info.width + 6;
	}
	await b.close();
}
await sharp({ create: { width: x, height: Math.max(...cells.map((c) => c.h)), channels: 3, background: '#888' } })
	.composite(cells.map(({ h, ...c }) => c))
	.png()
	.toFile(out);
