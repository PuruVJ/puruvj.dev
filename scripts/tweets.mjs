// the posts on x that the blog quotes, kept here: their words, and their pictures in static/tweets, so a page asks
// nobody else for anything. run it again when a post quotes a new one: node scripts/tweets.mjs
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
const root = new URL('../', import.meta.url).pathname;
const ids = new Set();
for (const d of readdirSync(root + 'src/content/blog')) for (const m of readFileSync(`${root}src/content/blog/${d}/+doc.svx`, 'utf8').matchAll(/x\.com\/i\/status\/(\d+)/g)) ids.add(m[1]);
mkdirSync(root + 'static/tweets', { recursive: true });
const pic = async (url, name, width) => {
	const r = await fetch(url);
	if (!r.ok) return null;
	const { data, info } = await sharp(Buffer.from(await r.arrayBuffer())).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
	writeFileSync(`${root}static/tweets/${name}.webp`, data);
	return { src: `/tweets/${name}.webp`, w: info.width, h: info.height };
};
async function one(t) {
	let text = t.text;
	for (const m of t.entities?.media ?? []) text = text.replace(m.url, '');
	for (const u of t.entities?.urls ?? []) text = text.replace(u.url, u.display_url);
	const photos = [];
	for (const [i, m] of (t.mediaDetails ?? []).entries()) photos.push({ ...(await pic(m.media_url_https, `${t.id_str}-${i}`, 1200)), video: m.type !== 'photo' });
	return { id: t.id_str, name: t.user.name, handle: t.user.screen_name, face: await pic(t.user.profile_image_url_https.replace('_normal', '_200x200'), `face-${t.user.screen_name}`, 96), date: t.created_at.slice(0, 10), likes: t.favorite_count, text: text.trim(), photos, quoted: t.quoted_tweet ? await one(t.quoted_tweet) : null };
}
const out = {};
for (const id of ids) {
	const token = ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
	const r = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=${token}`);
	const t = r.ok ? await r.json() : null;
	if (t?.__typename !== 'Tweet') { console.log(id, 'is gone', r.status, t?.__typename); continue; }
	out[id] = await one(t);
	console.log(id, out[id].handle, out[id].text.slice(0, 60), out[id].photos.length);
}
mkdirSync(root + 'src/lib/tweets', { recursive: true });
writeFileSync(root + 'src/lib/tweets/tweets.json', JSON.stringify(out, null, '\t') + '\n');
