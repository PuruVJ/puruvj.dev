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
- The words and the code are the post's own, whole and in order. A label is the only text of ours.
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
- Desktop: text 18 to 20px, code up to about 25px, content 1080px wide, centred. Really side by side from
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

## The language
A design is a stylesheet beside the post: `src/content/blog/<post>/+design.css`. The page is always the whole post in
its own order (src/lib/story/compile.server.ts), already readable (post.css). A design only says how pieces of it look and what
is put between them, so it can not lose or reorder a word. It is plain css (nesting too), plus:

    pieces    title   :text("starts with")   :code(3)   :img(0)       anywhere in a selector; numbers from 0
    inside    ::say("a sentence")   ::line(4)   ::lines(4-6)   ::word("useMemo")
    @post { idea: "the one thing the reader must get"; }
    @group name { from: <piece>; to: <piece>; }                    a run of pieces becomes <div class="name">
    @place clay(egg) { after: title; }                              a clay object
    @place Dock { before: :code(2); }                               Dock.svelte, beside the post
    @copy name { of: <piece>::say("..."); after: <piece>; }         a line shown again, as <p class="name">
    @label name { text: "before"; before: :code(2); }               a word or two of ours
    a place (before, after)   a piece: next to it, inside its groups.   .name: next to that whole group
    @loud;    in a rule: one of the few lines that are said loudly
    @bare;    in a listing's rule: no pane. a line of code that is a headline
    groups with a layout of their own from 1000px (post.css): .cols .pair .beside .along .hang .side

In listings the colour of a line or word is `--c`. A pointer that finds nothing, or two things, stops the build. Use container
queries (`cqi`, `@container (min-width: 1000px)`); `--m` is the page's margin, `--w` the width inside it, `--p1 --p2 --p3`
its shades, `--st-hot` the red, `--cm` the smallest code may be (`clamp(var(--cm), 2cqi, 20px)`). A group's name is a class: never
one the site has (`.b`, `.arr`, `.big`, `.num`). The css of a component that is not an island is lost: it stands in the design. A component is a small svelte file that imports its island `with { wake: 'visible' }`.
What a stylesheet can not do may have a page of its own, `+cut.svx` (flatten-settimeout).

## Building it
- Write +design.css. `pnpm check; pnpm build`, then look at 360, 390, 820, 1010, 1440, 1920, light and dark.
- Before handing over, look at the real picture, not only the numbers.
