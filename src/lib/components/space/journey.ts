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
	// When the page changes size under the reader (another language, a filtered list), the camera
	// stays where it is: `shift` is how far that is from the scroll, closed as the reader scrolls
	let shift = 0;
	/** The same for `within`, which also depends on how tall the section is */
	let lean = 0;
	let scrolled = scrollY;
	let now: Leg = { from: 0, within: 0, travel: 0 };
	/** The same, before easing: the section, how far into it, and how far out of it */
	let spot = { i: 0, within: 0, out: 0 };

	/** How far into section `i` position `at` is */
	const into = (i: number, at: number) => {
		const s = spans[i]!;
		const room = s.end - s.top;
		return room > 0 ? clamp((at - s.top) / room) * Math.min(1, room / innerHeight) : 0;
	};
	// Both gaps shrink as the reader moves
	const toward0 = (gap: number, by: number) => gap - Math.sign(gap) * Math.min(Math.abs(gap), by);

	const read = () =>
		PLACES.map((id) => {
			const el = document.getElementById(id);
			if (!el) return { top: 0, end: 0 };
			const top = el.getBoundingClientRect().top + scrollY;
			return { top, end: Math.max(top, top + el.offsetHeight - innerHeight) };
		});
	spans = read();

	// Read with the scroll, in the same frame: the browser moves the scroll to keep the text in
	// place as soon as the page changes, and old sizes with the new scroll would nudge the camera
	const follow = () => {
		const before = spans;
		spans = read();
		// (rounding while scrolling is not a change)
		const changed = spans.some(
			(s, i) => Math.abs(s.top - before[i]!.top) > 2 || Math.abs(s.end - before[i]!.end) > 2
		);
		if (!changed) return;
		const s = spans[spot.i]!;
		const next = spans[spot.i + 1];
		const room = s.end - s.top;
		y =
			next && spot.out > 0
				? s.end + spot.out * (next.top - s.end)
				: s.top + Math.min(room, spot.within * Math.max(room, innerHeight));
		shift = y - scrollY;
		lean = still ? 0 : spot.within - into(spot.i, y);
		scrolled = scrollY;
	};

	return {
		get now() {
			return now;
		},
		/** Eased scroll position: wheel steps become one continuous movement */
		step(dt: number): Leg {
			follow();
			const moved = Math.abs(scrollY - scrolled);
			shift = toward0(shift, moved / 2);
			lean = toward0(lean, moved / innerHeight / 2);
			scrolled = scrollY;
			const to = scrollY + shift;
			y = still || dt === 0 ? to : y + (to - y) * (1 - Math.exp(-dt * 7));
			let i = 0;
			while (i < spans.length - 1 && y >= spans[i + 1]!.top) i++;
			const s = spans[i]!;
			const next = spans[i + 1];
			const within = into(i, y) + lean;
			let travel = next && y > s.end ? clamp((y - s.end) / (next.top - s.end)) : 0;
			spot = { i, within, out: travel };
			// Reduced motion: no flight, one place or the other
			if (still) travel = travel > 0.5 ? 1 : 0;
			return (now = { from: i, within: still ? 0 : within, travel: smooth(0, 1, travel) });
		}
	};
}
