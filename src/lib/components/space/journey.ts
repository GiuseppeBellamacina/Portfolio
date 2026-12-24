// Turns the page's scroll into a trip: which place we are in and how far along the way to the next.
import { clamp, smooth } from './math';

export const PLACES = ['home', 'about', 'experience', 'projects', 'skills', 'contact'] as const;

export interface Leg {
	/** Index of the place we are in, or leaving */
	from: number;
	/** 0..1 through that section, while it fills the screen; a section barely taller than the
	 * screen stays near 0, or the camera would cross the whole place in a few pixels */
	within: number;
	/** 0..1 of the way to the next place, eased */
	travel: number;
}

export function createJourney(still: boolean) {
	let spans: { top: number; end: number }[] = [];
	let y = scrollY;
	const measure = () => {
		spans = PLACES.map((id) => {
			const el = document.getElementById(id);
			if (!el) return { top: 0, end: 0 };
			const top = el.getBoundingClientRect().top + scrollY;
			return { top, end: Math.max(top, top + el.offsetHeight - innerHeight) };
		});
	};
	measure();
	const ro = new ResizeObserver(measure);
	ro.observe(document.body);
	addEventListener('resize', measure);

	return {
		now: { from: 0, within: 0, travel: 0 } as Leg,
		/** Eased scroll position: wheel steps become one continuous movement */
		step(dt: number): Leg {
			y = still || dt === 0 ? scrollY : y + (scrollY - y) * (1 - Math.exp(-dt * 7));
			let i = 0;
			while (i < spans.length - 1 && y >= spans[i + 1]!.top) i++;
			const s = spans[i]!;
			const next = spans[i + 1];
			const room = s.end - s.top;
			const within = room > 0 ? clamp((y - s.top) / room) * Math.min(1, room / innerHeight) : 0;
			let travel = next && y > s.end ? clamp((y - s.end) / (next.top - s.end)) : 0;
			// Reduced motion: no flight, one place or the other
			if (still) travel = travel > 0.5 ? 1 : 0;
			return (this.now = { from: i, within: still ? 0 : within, travel: smooth(0, 1, travel) });
		},
		dispose() {
			ro.disconnect();
			removeEventListener('resize', measure);
		}
	};
}
