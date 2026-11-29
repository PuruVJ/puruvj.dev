import { createHighlighter } from 'shiki';
import { ink } from '../ink-theme.ts';

let h: ReturnType<typeof createHighlighter> | undefined;
/** each line of `code` as html, in the site's code colours (light, with the dark ones as --shiki-dark) */
export async function lines(code: string, lang: string): Promise<string[]> {
	h ??= createHighlighter({ themes: [ink.light, ink.dark] as never, langs: ['svelte', 'ts', 'tsx', 'js', 'jsx', 'html', 'css', 'scss', 'bash', 'json', 'yaml', 'go', 'diff', 'md'] });
	const s = await h;
	const l = s.getLoadedLanguages().includes(lang) ? lang : 'text';
	const { tokens } = s.codeToTokens(code, { lang: l as never, themes: { light: 'ink-light', dark: 'ink-dark' } });
	const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
	return tokens.map((row) =>
		row.map((k) => {
			const st = k.htmlStyle as Record<string, string> | undefined;
			return `<span style="${st ? Object.entries(st).map(([a, b]) => `${a}:${b}`).join(';') : ''}">${esc(k.content)}</span>`;
		}).join(''),
	);
}
