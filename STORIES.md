# Stories

The older format. New pages follow [DESIGNED-POSTS.md](./DESIGNED-POSTS.md).

A story is a post cut down to its turn, with its code really running beside it. It becomes `/writing/<slug>`;
the whole post stays at `/writing/<slug>/full` and `/writing/<slug>.md`. Puru's readers are developers.

The model to match, in look, tone and depth: `svelte-5-interval-rune` (src/content/stories, src/lib/stories).

## Words
- Only Puru's sentences, cut from the post, word for word: caps, "!!", emojis, asides, jokes. A story may drop
  sentences; it never rewrites, joins or adds one. `node scripts/check-stories.ts <slug>` enforces it.
- A plain typo may be fixed, listed in the frontmatter `fixes:` ('as shown': 'as it is in the post').
- Labels, buttons, units and axis names in panels are ours: lowercase, short, technical. No sentences, no
  commentary, no jokes, no em dashes.
- Headings are the post's own headings. The title and description are already in the page's header.

## Code
- A name that is plainly a typo or a helper the post never defines (`getUsersData`, a `sleep`) is simply defined for the demo, so
  the post's code runs as written. Say so in the report, not on the page.
- Code comes from the post by number: `<Code {post} n={3} />`, a diff with `from={1}`. Never retyped.
- Every claim the post makes about code gets RUN, for real. Where a post's code is wrong, stale or leaks, do not
  hide it and do not fix it quietly: show what it does in the panel, and write it up in the report. A fix may be
  shown as `<Code {post} code={...} name="..." from={n} />`, which is marked "not in the post".

## The story in it
Light, and only from Puru's own sentences. A developer should want to know what happens next.
- Open where it started for him: the annoyance, the bug, the bet, the dare. Not with a definition.
- Set it up so something is wrong before the fix appears; let the reader run the wrong thing first.
- One turn: the sentence where it changes. One ending: the sentence that lands it. Set those (and, if it earns it, the
  opening one) large with `<Beat>...</Beat>` (import Beat from '#lib/stories/Beat.svelte'). Two or three a story, never more,
  each a sentence of the post, not a heading repeated.
- Order is the post's order. Cut what does not move it along.
- No decoration that tells nothing (Puru: a line down the left "adds nothing"). Nothing cute: no metaphors, characters or animation.

## Panels
- One idea the reader can only get by running it: the order it executes, the real diff, the timing, the output,
  the size, the types, the query plan, the bytes. One to three panels a story. If nothing can run (a rant, a student pack),
  no panel: the cut text and its prop are the story. Do not invent a gimmick.
- Real measurements on the reader's machine, or real numbers recorded by a script kept in the story's folder (with
  versions and date). Never made-up data, never a simulated result shown as a real one. A result that does
  not flatter the post's point is shown as it is.
- No cartoon metaphors, mascots or storybook objects. No autoplay, no scroll animation, no looping motion. Things change
  when the reader acts. Never reads or sends anything about the reader.
- A panel is a Svelte 5 component in `src/lib/stories/<slug>/`, imported `with { wake: 'visible' }` in the svx's script.
  It must render on the server (no window at module top), clean up in an attachment (timers, listeners, workers),
  work by thumb at 360px and by keyboard, and use the classes in `story.css` (`st-live`, `st-bar`, `st-nums`, `st-out`,
  `st-two`, `st-hot`). No $effect for state, no requestAnimationFrame loop inside an effect, no per-frame $state.
  Colours only from tokens (`--ink`, `--ink-2`, `--ink-3`, `--paper`, `--rule`, `--hair`, `--st-hot`). Props passed to islands must be plain data.
- No new dependencies in package.json. Heavy things (a compiler) are precomputed by a script in the story's folder into a small json.

## Prop
- One or two a story, in frontmatter `props: [name]`: see scripts/props/README.md. Put new ones in
  `scripts/props/<batch>.ts`. Reuse one only for posts on the same subject.

## Report
`/Users/puruvj/Projects/.agent-handoffs/stories/<slug>.md`: what runs, what was measured, every claim in the post found wrong
or stale (with the output that shows it), anything skipped and why.
