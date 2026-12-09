<script lang="ts">
	import { Img, type ImageDescriptor } from '@ogygia/image';
	// a print is about a quarter of a phone's width: a 3x phone gets a 2x file (see Photo.svelte)
	const SIZES = '(max-width: 500px) and (min-resolution: 2.5dppx) calc(28vw * 2 / 3), (max-width: 500px) 28vw, (min-width: 300px) 300px, 100vw';
	import { clothesline } from './clothesline.ts';
	import { needs_tap, wake_audio } from '../audio.ts';
	import { MUTE_KEY } from './line-sound.ts';

	// neapolitan pizzas, pinned to one line like prints drying in a darkroom, hung in a hurry: a wire
	// sags across the page and every photo hangs off it on a wooden peg, some on a longer string than
	// others, different sizes, crooked, crowding and overlapping each other. to add one, add a file
	// to src/lib/life and a line to PIZZAS.
	const PIZZAS: { of: ImageDescriptor; alt: string }[] = [
		{ of: import.meta.og.image('./pizza-1.jpg'), alt: 'a margherita in its box, leopard-spotted crust, basil on top' },
		{ of: import.meta.og.image('./pizza-2.jpg'), alt: 'a pizza with rounds of goat cheese, at a café table' },
		{ of: import.meta.og.image('./pizza-3.jpg'), alt: 'a pizza of grilled aubergine, courgette, peppers and two chillies' },
		{ of: import.meta.og.image('./pizza-4.jpg'), alt: 'a charred, puffy crust with burrata, basil and chilli flakes, in its box' },
		{ of: import.meta.og.image('./pizza-5.jpg'), alt: 'a pizza with black olives and peppers' },
		{ of: import.meta.og.image('./pizza-6.jpg'), alt: 'an oval pizza with feta, olives and green chillies on a wooden board' },
		{ of: import.meta.og.image('./pizza-7.jpg'), alt: 'a pizza with mushrooms, olives and peppers' },
	];

	// seeded mess, so it is the same mess every time
	const rnd = (i: number, k: number) => {
		const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
		return v - Math.floor(v);
	};
	// one line across a wide page, two on a big phone, three on a phone, zigzagging down as one rope
	// would from nail to nail. css shows one set, and a line that is not shown is never woken.
	// slope: how much lower its right nail is, px. lo: how far in the end prints hang. w, drop: the
	// prints' size and string, times their own
	const all = PIZZAS.map((p, i) => ({ p, i }));
	const rows = [
		{ set: all, cls: 'one', sag: 46, slope: 0, lo: 0.07, mess: 0.7, w: 1, drop: 1 },
		{ set: all.slice(0, 4), cls: 'two', sag: 34, slope: 26, lo: 0.13, mess: 0.25, w: 1.35, drop: 0.5 },
		{ set: all.slice(4), cls: 'two', sag: 34, slope: -26, lo: 0.18, mess: 0.25, w: 1.35, drop: 0.5 },
		{ set: all.slice(0, 2), cls: 'three', sag: 20, slope: 30, lo: 0.28, mess: 0.3, w: 2, drop: 0.4 },
		{ set: all.slice(2, 5), cls: 'three', sag: 22, slope: -30, lo: 0.18, mess: 0.3, w: 1.75, drop: 0.4 },
		{ set: all.slice(5), cls: 'three', sag: 20, slope: 30, lo: 0.3, mess: 0.3, w: 1.9, drop: 0.4 },
	];
	type Row = (typeof rows)[number];
	const tilt = (i: number) => +((rnd(i, 1) - 0.5) * 11).toFixed(2);
	// where the wire is, 0..1 across: it sags in the middle, `sag` px at its lowest
	const sag = (r: Row, x: number) =>
		r.sag * (1 - (2 * x - 1) ** 2) + r.slope * x + Math.max(0, -r.slope);
	// spread along the wire, but bunched and uneven, not spaced out evenly
	const at = (r: Row, k: number) =>
		r.lo + ((k + (rnd(r.set[k].i, 2) - 0.5) * r.mess) * (1 - 2 * r.lo)) / (r.set.length - 1);
	// some hang on a longer string, some are bigger
	const drop = (i: number) => Math.round(rnd(i, 3) * 54);
	const size = (i: number) => +(12 + rnd(i, 4) * 6).toFixed(2);
	const f = (n: number) => +n.toFixed(2);
	// one sound switch for the whole site: the toy shelf's, kept under the same key
	let muted = $state(false);
	// a touch screen nobody has tapped yet makes no sound: the switch asks for the tap first
	let ask = $state(false);
	function toggle() {
		wake_audio();
		if (ask && !muted) return;
		muted = !muted;
		try {
			localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
		} catch {}
	}
	// once awake, the line is a rope you can pull and the prints swing on it (see clothesline.ts)
	const hang = (r: Row) => (el: HTMLElement) => {
		try {
			muted = localStorage.getItem(MUTE_KEY) === '1';
		} catch {}
		ask = needs_tap();
		const free = () => (ask = needs_tap());
		addEventListener('audio-free', free);
		const stop = clothesline(el, {
			at: r.set.map((_, k) => at(r, k)),
			tilt: r.set.map(({ i }) => tilt(i)),
			rest: (x) => 6 + sag(r, x),
			muted: () => muted,
		});
		return () => {
			removeEventListener('audio-free', free);
			stop?.();
		};
	};
	const wire = (r: Row) => 'M0 6' + Array.from({ length: 41 }, (_, i) => `L${f(i * 25)} ${f(6 + sag(r, i / 40))}`).join('');
</script>

{#each rows as row, r (r)}
	<div class="line {row.cls}" {@attach hang(row)}>
		<svg class="wire" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
			<path d={wire(row)} />
		</svg>
		<span class="nail l" style="top: {f(2 + sag(row, 0))}px" aria-hidden="true"></span>
		<span class="nail r" style="top: {f(2 + sag(row, 1))}px" aria-hidden="true"></span>
		<button type="button" class="mute" aria-pressed={!muted} onclick={toggle}>{muted ? 'sound off' : ask ? 'tap for sound' : 'sound on'}</button>
		<ul>
			{#each row.set as { p, i }, k (i)}
				{@const x = at(row, k)}
				<li style="left: {x * 100}%; top: {f(6 + sag(row, x))}px; --r: {tilt(i)}deg; --drop: {Math.round(drop(i) * row.drop)}px; --w: {f(size(i) * row.w)}%; z-index: {1 + Math.round(rnd(i, 5) * 6)}">
					<span class="peg" aria-hidden="true"></span>
					<span class="string" aria-hidden="true"></span>
					<div class="print"><Img of={p.of} alt={p.alt} aspect="3/4" width={300} sizes={SIZES} layout="constrained" /></div>
				</li>
			{/each}
		</ul>
	</div>
{/each}

<style>
	.line {
		position: relative;
		height: 400px;
	}
	.line + .line {
		margin-top: 24px;
	}
	.wire {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 60px;
		overflow: visible;
	}
	.wire path {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	/* where the wire is tied off */
	.nail {
		position: absolute;
		top: 2px;
		width: 7px;
		height: 7px;
		border: 1px solid var(--ink-2);
		border-radius: 50%;
		background: var(--paper);
	}
	.nail.l {
		left: -3px;
	}
	.nail.r {
		right: -3px;
	}
	/* the sound switch, like the toy shelf's: only there once the line can be pulled */
	.mute {
		all: unset;
		position: absolute;
		top: -24px;
		right: 16px;
		font-family: var(--mono);
		font-size: 10px;
		color: var(--ink-3);
		cursor: pointer;
	}
	.mute:hover {
		color: var(--ink);
	}
	.mute:focus-visible {
		outline: 1.5px solid var(--ink);
		outline-offset: 2px;
	}
	.line:not(:global(.live)) .mute {
		display: none;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		position: absolute;
		width: clamp(110px, var(--w), 210px);
		translate: -50% 0;
		/* it hangs from the peg, so it turns about the peg */
		transform-origin: 50% 0;
		rotate: var(--r);
	}
	/* a wooden peg in line: two jaws and a spring */
	.peg {
		position: absolute;
		left: 50%;
		top: -9px;
		width: 9px;
		height: 26px;
		translate: -50% 0;
		z-index: 2;
		border: 1px solid var(--ink-2);
		border-radius: 2px;
		background:
			linear-gradient(var(--ink-3), var(--ink-3)) 50% 0 / 1px 100% no-repeat,
			var(--paper);
	}
	.peg::after {
		content: '';
		position: absolute;
		left: -3px;
		right: -3px;
		top: 9px;
		height: 3px;
		border: 1px solid var(--ink-2);
		border-radius: 2px;
		background: var(--paper);
	}
	/* the string from the peg down to the print */
	.string {
		display: block;
		width: 1px;
		height: var(--drop);
		margin: 0 auto;
		background: var(--ink-3);
	}
	.print {
		margin-top: 0;
		padding: 7px 7px 22px;
		background: var(--print, #fbfaf7);
		box-shadow: var(--shadow, 0 10px 26px -10px rgba(30, 28, 20, 0.28));
	}
	.print :global(img) {
		display: block;
		width: 100%;
		height: auto;
	}

	/* the wire is redrawn as it bends, alone */
	.line:global(.live) .wire {
		will-change: transform;
	}
	/* awake: the prints can be picked up and moved along the wire */
	.line:global(.live) li {
		cursor: grab;
		/* each print is drawn once and then only moved: a swing costs no redraw of its photo */
		will-change: translate, rotate;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
	}
	.line:global(.live) li:global(.held) {
		cursor: grabbing;
	}
	.line:global(.live) :global(img) {
		-webkit-user-drag: none;
	}

	.two,
	.three {
		display: none;
	}
	/* a line's sound switch stands in for all of them */
	.two + .two .mute,
	.three + .three .mute {
		display: none;
	}
	/* they are no taller than they must be: a finger on a print pulls its line, so the page is
	   scrolled from beside or between them */
	@media (max-width: 760px) {
		.one {
			display: none;
		}
		.two {
			display: block;
			height: 250px;
		}
		.two + .two {
			height: 270px;
			margin-top: 0;
		}
		li {
			width: clamp(64px, var(--w), 190px);
		}
		.print {
			padding: 5px 5px 15px;
		}
		.mute {
			top: -28px;
			right: 8px;
		}
		.mute::after {
			content: '';
			position: absolute;
			inset: -14px;
		}
	}
	@media (max-width: 480px) {
		.two {
			display: none;
		}
		.three {
			display: block;
			height: 190px;
		}
		.three + .three {
			height: 176px;
			margin-top: 0;
		}
		.three + .three + .three {
			height: 216px;
		}
	}
</style>
