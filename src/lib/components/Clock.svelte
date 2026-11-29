<script lang="ts">
	// india time. the server renders the label; this fills the time in, writing straight to the DOM.
	const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
	function tick(el: HTMLElement) {
		const colon = document.createElement('span');
		colon.className = 'colon';
		colon.textContent = ':';
		const write = () => {
			const [h, m] = fmt.format(new Date()).split(':');
			const up = document.createElement('span');
			up.className = 'up';
			const sky = (globalThis as unknown as { india_sky?: (t: number, d: boolean) => { day: boolean } }).india_sky;
			if (sky) up.textContent = sky(Date.now(), false).day ? ", sun's up" : ", moon's up";
			el.replaceChildren(`india ${h}`, colon, m, up);
		};
		write();
		const t = setInterval(write, 15000);
		return () => clearInterval(t);
	}
</script>

<span class="clock" {@attach tick}>india</span>
