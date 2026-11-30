Clay props: one or two per post, about that post's subject, lying on its page.

A prop is a function in any `scripts/props/*.ts` file (each default-exports a record of them; `base.ts` has
the first sixteen). It builds itself into `W`, centred on 0,0,0, on a table at y = 0, within about 1.2 units
each way, from `kit.ts`: `P2(geometry, material, position, scale, rotation)`, `cyl`, `tor`, `lathe`, `sweep`,
`rbox`, `box`, `timer`, and the tones `PALE`, `MID`, `DK`, `WHITE`. Grey clay, with red (`RED`) at most for one part. It should look dropped
there: on its side, turned, a little open. Recognisable at 168px wide, from its outline alone.

    PLAYWRIGHT=/path/to/playwright/index.mjs node scripts/props/shoot.mjs name --sheet /tmp/x.png
