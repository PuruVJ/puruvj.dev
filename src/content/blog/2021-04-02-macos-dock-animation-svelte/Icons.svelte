<script lang="ts">
	// the dock of the post, on this site's own objects. each icon's width follows how far its middle is
	// from the cursor, on a spring: the same sums, numbers and spring as in the post
	import { onMount } from 'svelte';
	let { baseWidth, distanceInput, widthOutput, spring }: { baseWidth: number; distanceInput: number[]; widthOutput: number[]; spring: { damping: number; stiffness: number } } = $props();

	const apps = ['bucket', 'magnet', 'chocolate', 'hourglass', 'floppy', 'tophat', 'bulb', 'padlock', 'metronome', 'folder', 'handset', 'movingbox'];
	let el: HTMLElement;

	function interpolate(input: number[], output: number[]) {
		return (x: number) => {
			if (x <= input[0]) return output[0];
			for (let i = 1; i < input.length; i++) if (x <= input[i]) return output[i - 1] + ((x - input[i - 1]) / (input[i] - input[i - 1])) * (output[i] - output[i - 1]);
			return output[output.length - 1];
		};
	}

	onMount(() => {
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		const icons = [...el.querySelectorAll<HTMLElement>('.icon')];
		const size = interpolate(distanceInput, widthOutput);
		const now = icons.map(() => baseWidth);
		const last = icons.map(() => baseWidth);
		let mouseX: number | null = null;
		let raf = 0;
		let at = 0;
		function frame(t: number) {
			raf = 0;
			// a spring tick is a 60th of a second, however fast the screen is
			const dt = at ? Math.min(2, ((t - at) * 60) / 1000) : 1;
			at = t;
			const k = icons[0].parentElement!.clientWidth ? parseFloat(getComputedStyle(el).getPropertyValue('--k')) || 1 : 1;
			// all read before any is written
			const to = icons.map((i) => {
				if (mouseX === null) return baseWidth;
				const r = i.getBoundingClientRect();
				return size((mouseX - (r.left + r.width / 2)) / k);
			});
			let moving = mouseX !== null;
			icons.forEach((i, n) => {
				const v = (now[n] - last[n]) / dt;
				const d = to[n] - now[n];
				const a = spring.stiffness * d - spring.damping * v;
				const step = (v + a) * dt;
				last[n] = now[n];
				if (still.matches || (Math.abs(step) < 0.02 && Math.abs(d) < 0.02)) now[n] = last[n] = to[n];
				else (now[n] += step), (moving = true);
				i.style.setProperty('--px', (now[n] / baseWidth).toFixed(4));
			});
			if (moving) raf = requestAnimationFrame(frame);
			else at = 0;
		}
		const kick = () => (raf ||= requestAnimationFrame(frame));
		const move = (e: PointerEvent) => ((mouseX = e.clientX), kick());
		const leave = () => ((mouseX = null), kick());
		el.addEventListener('pointerdown', move);
		el.addEventListener('pointermove', move);
		for (const t of ['pointerleave', 'pointercancel'] as const) el.addEventListener(t, leave);
		const up = (e: PointerEvent) => e.pointerType !== 'mouse' && leave();
		el.addEventListener('pointerup', up);
		return () => cancelAnimationFrame(raf);
	});
</script>

<div class="room"><div class="dock-el" bind:this={el} style="--base: {baseWidth}px" aria-hidden="true">
	{#each apps as app (app)}
		<span class="icon"><i class="clay" style="--day: url(/clay/props/{app}.webp); --night: url(/clay/props/{app}-dark.webp)"></i></span>
	{/each}
</div></div>

<style>
	/* it grows out to both sides from its middle, over the edges if it must */
	.room {
		display: flex;
		justify-content: center;
	}
	.dock-el {
		--k: 1;
		display: flex;
		align-items: flex-end;
		width: max-content;
		height: calc(var(--base) * var(--k) + 18px);
		flex: none;
		padding: 9px 12px;
		box-sizing: border-box;
		border-radius: 20px;
		background: color-mix(in srgb, var(--ink) 9%, transparent);
		box-shadow:
			inset 0 0 0 1px color-mix(in srgb, var(--ink) 9%, transparent),
			0 14px 26px -8px color-mix(in srgb, #000 34%, transparent);
		touch-action: pan-y;
		user-select: none;
	}
	.icon {
		--s: calc(var(--base) * var(--k) * var(--px, 1));
		position: relative;
		flex: none;
		width: var(--s);
		height: var(--s);
	}
	.icon .clay {
		position: absolute;
		left: 50%;
		bottom: -30%;
		width: 176%;
		height: auto;
		aspect-ratio: 504 / 414;
		translate: -50% 0;
		pointer-events: none;
		animation: none;
	}
	.icon:hover .clay {
		filter: none;
	}
	@container (max-width: 1040px) {
		.dock-el {
			--k: 0.72;
		}
	}
	@container (max-width: 720px) {
		.dock-el {
			--k: 0.66;
			padding-inline: 8px;
		}
		.icon:nth-child(n + 6) {
			display: none;
		}
	}
</style>
