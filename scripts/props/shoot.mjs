// shoots clay props to static/clay/props/<name>.webp and <name>-dark.webp (4 frames side by side).
//   PLAYWRIGHT=/path/to/playwright/index.mjs node scripts/props/shoot.mjs [name ...]
// with --sheet also writes a contact sheet to the path after it.
import { readdirSync, writeFileSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const here = fileURLToPath(new URL('.', import.meta.url));
const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const at = args.indexOf('--sheet');
const sheet = at >= 0 ? args.splice(at, 2)[1] : null;
const tmp = mkdtempSync(tmpdir() + '/props-');
const files = readdirSync(here).filter((f) => f.endsWith('.ts') && !['kit.ts', 'shoot.ts', 'sets.gen.ts'].includes(f));
writeFileSync(here + 'sets.gen.ts', files.map((f, i) => `import s${i} from './${f}';`).join('\n') + `\nexport const sets = [${files.map((_, i) => 's' + i).join(', ')}];\n`);
const { build } = await import('vite');
await build({ root, configFile: false, logLevel: 'error', build: { outDir: tmp, emptyOutDir: false, copyPublicDir: false, lib: { entry: here + 'shoot.ts', formats: ['iife'], name: 'shoot', fileName: () => 's.js' } } });
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const b = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] });
const p = await b.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
const font = (f) => readFileSync(root + 'node_modules/' + f).toString('base64');
await p.setContent(`<style>@font-face{font-family:IS;src:url(data:font/woff2;base64,${font('@fontsource-variable/instrument-sans/files/instrument-sans-latin-standard-normal.woff2')})}@font-face{font-family:PM;src:url(data:font/woff2;base64,${font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2')})}</style>`);
await p.evaluate(() => Promise.all([document.fonts.load('600 20px IS'), document.fonts.load('400 20px PM')]));
await p.addScriptTag({ path: tmp + '/s.js' });
const keys = (await p.evaluate(() => window.keys)).filter((k) => !args.length || args.includes(k));
mkdirSync(root + 'static/clay/props', { recursive: true });
const cells = [];
for (const k of keys)
	for (const night of [false, true]) {
		const frames = [];
		await p.evaluate(([k, n]) => window.snap(k, n, 0), [k, night]);
		for (let f = 0; f < 4; f++) frames.push(Buffer.from((await p.evaluate(([k, n, f]) => window.snap(k, n, f), [k, night, f])).split(',')[1], 'base64'));
		await sharp({ create: { width: 2016, height: 414, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
			.composite(frames.map((input, i) => ({ input, left: i * 504, top: 0 })))
			.webp({ quality: 78, alphaQuality: 80 })
			.toFile(`${root}static/clay/props/${k}${night ? '-dark' : ''}.webp`);
		if (sheet) cells.push({ input: await sharp(frames[0]).flatten({ background: night ? '#0f0f0e' : '#f4f3ef' }).resize({ width: 240 }).toBuffer(), left: (cells.length % 8) * 244, top: Math.floor(cells.length / 8) * 201 });
	}
await b.close();
if (sheet) await sharp({ create: { width: 1952, height: Math.ceil(cells.length / 8) * 201, channels: 3, background: '#888' } }).composite(cells).png().toFile(sheet);
console.log(keys.length, 'props');
