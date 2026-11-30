// a post on x, as the site shows it: a clipping. its words are kept in tweets.json (scripts/tweets.mjs)
import data from './tweets.json' with { type: 'json' };

type Pic = { src: string; w: number; h: number; video?: boolean };
type Post = { id: string; name: string; handle: string; face: Pic | null; date: string; likes: number; text: string; photos: Pic[]; quoted: Post | null };
const posts = data as unknown as Record<string, Post>;
const esc = (s: string) => s.replace(/&(?!amp;|lt;|gt;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function one(t: Post, inner = false): string {
	const face = t.face ? `<img class="xp-face" src="${t.face.src}" alt="" width="${t.face.w}" height="${t.face.h}" loading="lazy">` : '';
	const photos = t.photos.map((p) => `<a class="xp-photo" href="https://x.com/${t.handle}/status/${t.id}"><img src="${p.src}" alt="picture in the post by ${esc(t.name)}" width="${p.w}" height="${p.h}" loading="lazy"></a>`).join('');
	const text = t.text
		? `<div class="xp-text">${t.text.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}</div>`
		: '';
	const tag = inner ? 'div' : 'figure';
	return `<${tag} class="${inner ? 'xp-in' : 'xpost'}"><div class="xp-who">${face}<b>${esc(t.name)}</b> <span>@${esc(t.handle)}</span></div>${text}${photos ? `<div class="xp-photos n${t.photos.length}">${photos}</div>` : ''}${t.quoted ? one(t.quoted, true) : ''}${
		inner ? '' : `<figcaption><span>${t.likes.toLocaleString('en')} likes</span><time datetime="${t.date}">${t.date.replaceAll('-', '.')}</time><a href="https://x.com/${t.handle}/status/${t.id}">on x ↗</a></figcaption>`
	}</${tag}>`;
}

/** the link a post has in its markdown, made into the clipping. one that is gone from x stays a link */
export const tweets = (html: string) =>
	html.replace(/<p class="tweet"><a\b[^>]*status\/(\d+)[^>]*>[\s\S]*?<\/a><\/p>/g, (link, id: string) => (posts[id] ? one(posts[id]) : link));
