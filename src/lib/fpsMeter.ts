// Development only: the page's frame rate, always on screen, and what the sky has settled on

type Sky = { stats: { quality: number; capped: boolean } };

export function initFpsMeter(): () => void {
	const box = document.createElement('div');
	box.style.cssText =
		'position:fixed;right:8px;top:8px;z-index:10001;padding:2px 8px;border-radius:6px;background:#000c;color:#4ade80;font:12px/1.6 monospace;pointer-events:none';
	box.setAttribute('aria-hidden', 'true');
	document.body.append(box);

	let frames = 0;
	let worst = 0;
	let last = performance.now();
	let since = last;
	let raf = requestAnimationFrame(function tick(now) {
		raf = requestAnimationFrame(tick);
		frames++;
		worst = Math.max(worst, now - last);
		last = now;
		if (now - since < 500) return;
		const sky = (window as unknown as { __space?: () => Sky }).__space?.().stats;
		const state = sky ? ` · sky q${sky.quality}${sky.capped ? ' · 60 cap' : ''}` : '';
		box.textContent = `${Math.round((frames * 1000) / (now - since))} fps · max ${Math.round(worst)} ms${state}`;
		frames = worst = 0;
		since = now;
	});

	return () => {
		cancelAnimationFrame(raf);
		box.remove();
	};
}
