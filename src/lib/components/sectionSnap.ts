// The first scroll down in the hero becomes a flight to About.
// From there on, and on the way back up, scrolling is the browser's.
const FLIGHT_MS = 2100;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function initSectionSnap(): () => void {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	let raf = 0;
	let touchY = 0;
	const hero = document.getElementById('home')!;
	// A hero taller than the window is scrolled as usual: the flight would skip its end
	const ready = () => !raf && scrollY < 8 && hero.offsetHeight <= innerHeight + 8;
	const stop = () => {
		cancelAnimationFrame(raf);
		raf = 0;
	};
	function fly() {
		const from = scrollY;
		const strip =
			parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--turi-strip')) || 0;
		const to = document.getElementById('about')!.offsetTop - strip;
		let t0 = 0;
		const frame = (now: number) => {
			t0 ||= now;
			const p = Math.min((now - t0) / FLIGHT_MS, 1);
			scrollTo({ top: from + (to - from) * ease(p), behavior: 'instant' });
			raf = p < 1 ? requestAnimationFrame(frame) : 0;
		};
		raf = requestAnimationFrame(frame);
	}
	const onWheel = (e: WheelEvent) => {
		if (e.ctrlKey) return;
		if (raf) {
			e.preventDefault();
			// Scrolling back up hands the page over at once
			if (e.deltaY < 0) stop();
		} else if (ready() && e.deltaY > 0) {
			e.preventDefault();
			fly();
		}
	};
	const onStart = (e: TouchEvent) => (touchY = e.touches[0]!.clientY);
	const onMove = (e: TouchEvent) => {
		const up = touchY - e.touches[0]!.clientY;
		if (raf) {
			if (e.cancelable) e.preventDefault();
		} else if (ready() && e.touches.length === 1 && up > 8 && e.cancelable) {
			e.preventDefault();
			fly();
		}
	};
	const onKey = (e: KeyboardEvent) => {
		const typing = (e.target as HTMLElement).closest('a, button, input');
		if (raf && e.key === 'Escape') stop();
		if (typing || !ready() || !['ArrowDown', 'PageDown', ' '].includes(e.key)) return;
		e.preventDefault();
		fly();
	};
	addEventListener('wheel', onWheel, { passive: false });
	addEventListener('touchstart', onStart, { passive: true });
	addEventListener('touchmove', onMove, { passive: false });
	addEventListener('keydown', onKey);
	return () => {
		stop();
		removeEventListener('wheel', onWheel);
		removeEventListener('touchstart', onStart);
		removeEventListener('touchmove', onMove);
		removeEventListener('keydown', onKey);
	};
}
