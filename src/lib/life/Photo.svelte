<script lang="ts">
	import { Img, type ImageDescriptor } from '@ogygia/image';

	// a photo, or until there is one, a ruled block the same shape with its name on it.
	// to put the real photo in, give `of` an import.meta.og.image(...) of it: nothing else changes.
	let {
		of = null,
		name,
		alt = '',
		aspect = '4/5',
		width = 480,
		phone,
	}: {
		of?: ImageDescriptor | null;
		name: string;
		alt?: string;
		aspect?: string;
		width?: number;
		/** how wide it shows on a phone (up to 500px wide), as a css length: '84px', 'calc(103vw - 88px)' */
		phone?: string;
	} = $props();

	// a phone is told the photo's real width there, and a 3x phone two thirds of it: it gets a 2x
	// file, which looks the same at arm's length and is about half the bytes
	const sizes = $derived(phone && `(max-width: 500px) and (min-resolution: 2.5dppx) calc(${phone} * 2 / 3), (max-width: 500px) ${phone}, (min-width: ${width}px) ${width}px, 100vw`);
</script>

<figure class="photo" style:aspect-ratio={aspect.replace('/', ' / ')}>
	{#if of}
		<Img {of} {alt} {aspect} {width} {sizes} layout="constrained" />
	{:else}
		<div class="slot" aria-hidden="true"><span>photo · {name}</span></div>
	{/if}
</figure>

<style>
	.photo {
		position: relative;
		width: 100%;
		overflow: hidden;
		outline: 1px solid var(--hair);
		outline-offset: -1px;
	}
	/* the grain, the soft corners and the tone are baked into the photo file itself
	   (developed once, by hand, before it goes in), so the page only places it */
	.photo :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* ruled in pencil, like the unannounced project on /work */
	.slot {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: flex-end;
		padding: 12px 14px;
		background:
			repeating-linear-gradient(-45deg, transparent 0 9px, var(--hair) 9px 10px),
			var(--paper-2);
	}
	.slot span {
		font-family: var(--mono);
		font-size: 10.5px;
		color: var(--ink-3);
		background: var(--paper-2);
		padding: 2px 5px;
	}
</style>
