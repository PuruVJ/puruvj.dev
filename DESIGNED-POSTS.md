# Designed posts

The rules for a post with its own page: `src/content/blog/<post>/+cut.svx`, beside `+doc.svx`.  The models: `flatten-settimeout` and `deep-dive-into-preact-source-code`.

## First
- Write down the one thing the reader must get. The layout shows it, without a label. A page that looks good and
  does not land it has failed. Keep the sentences that explain it.
- The layout is the post's own idea (setTimeout indents like its code, Preact stands on its shared functions).
  A new experiment for every post; no two look alike. One measure runs the whole page. Put both in `idea` and `rule`.
- Readers are developers. Code is the hero. No toy metaphors for code.
- If you need to explain it, it is not clear. If it is not clear to Puru, it is not clear to anyone.
- One page at a time. Puru looks at each before the next.

## Words and code
- Only Puru's sentences, word for word: caps, "!!", emojis, jokes. Fetched with `<T q="start" to="end" />`, never typed.
- Code is fetched by block and line with `<Code n lines />`. Code the post lacks is `mine`, and is reported to Puru.
- Run the post's claims. What is wrong or stale is reported, never quietly fixed.

## Look
- Still. No motion, boxes of content, cards, decorative lines, or script for decoration.
- Reading text is never under 18px on a desktop. Scale tricks are for numbers and names, never for the words that explain. No thin
  column alone in an empty page.
- Code is 15px or more on a desktop and 13px on a phone, always. A layout that needs it smaller is the wrong layout.
- What can be played with, is: the post's own code, run by the reader, set in the page's own type (`.play`). Like the dock.
- Before and after are told apart before the code is read: the sentence that introduces each one, or a small label over it. Never two
  listings stacked and left to be guessed.
- Three lines of code or more stand on a pane, 18px at most, line height 1.7. Reading text has a line height of 1.5.
- Headings are calm: about 72px for the title, 50px for the rest, unless the size itself says something.
- A number never stands alone: it carries the name of what it measures, in the same breath.
- Side by side means "compare these". Only what differs goes side by side; what is the same is shown once. The sentence that says
  what to look for comes before the code, never after it or between.
- It flows: each part joins the next. It can be scanned. No big empty gaps.
- Desktop: text 18 to 20px, code up to about 25px, headings 60 to 116px, content 1080px wide, centred. Really side by side from
  1000px. A laptop screen holds a whole thought. Phone: the same idea, nothing cut off.
- Reading text is never under 18px on desktop and fills the composition: no narrow column floating in an empty page, no tiny
  title. Scale tricks are for numbers and names, never for the words that explain.
- Works in every look, light and dark. Text that must be read is readable.

## The clay object
- Every page has one (two at most): a 3D object of clay, with its own real shadow. It should feel like you could
  pick it up: weight, soft edges, a little off straight. Its shadow is in the picture whole, never cut off.
- It is made for that post and no other page uses it. Its shape says something about the post's one idea.
- It is grey, and turns to its own colours when pointed at. It stands big enough to feel, and never over words.
- How to make one: scripts/props/README.md. `W.userData.shadow` and `W.userData.key` set its shadow and its light.

## Building it
- `.svx`, styled with scoped CSS. No blank lines inside the markup. Class names that are not used site-wide.
- `pnpm check; pnpm build`, then look at 360, 402, 820, 1440 and 1920, light and dark.
- Before handing over, look at the real picture, not only the numbers.

## Which posts
- Every post gets a designed page, except the ones with `archived: true` in their frontmatter.
