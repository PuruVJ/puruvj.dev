<script lang="ts">
	// india time. the server renders the label; this fills the time in, writing straight to the DOM.
	const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
	function tick(el: HTMLElement) {
		const time = el.querySelector<HTMLElement>('.time')!;
		const up = time.querySelector<HTMLElement>('.up')!;
		const colon = document.createElement('span');
		colon.className = 'colon';
		colon.textContent = ':';
		const write = () => {
			const [h, m] = fmt.format(new Date()).split(':');
			const sky = (globalThis as unknown as { india_sky?: (t: number, d: boolean) => { day: boolean } }).india_sky;
			up.textContent = !sky ? '' : sky(Date.now(), false).day ? ", sun's up" : ", moon's up";
			time.replaceChildren(h, colon, m, up);
			time.classList.add('told');
		};
		write();
		const t = setInterval(write, 15000);
		return () => clearInterval(t);
	}
</script>

<!-- the time's place is kept from the first paint, so 'india' never moves; the time fades in there -->
<span class="clock" {@attach tick}>india <span class="time">00:00<span class="up"></span></span></span>

<style>
	.up {
		display: inline-block;
		width: 11ch;
		white-space: pre;
	}
	.time:not(:global(.told)) {
		opacity: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.time {
			transition: opacity 0.6s ease;
		}
	}
</style>
