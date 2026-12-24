import type { Leg } from './journey';
import { between, clamp, lerp, smooth, type V3 } from './math';
import type { View } from './engine';

/** How each place is framed when it arrives and when it is about to be left */
export interface Place {
	top: View;
	bottom?: Partial<View>;
	/** Light behind the content */
	dim: number;
}

export const view = (target: V3, dist: number, el: number, more: Partial<View> = {}): View => ({
	target,
	dist,
	el,
	az: -Math.PI / 2,
	roll: 0,
	center: [0, 0],
	...more
});

/** The camera along the trip, and how present each place is (0..1) */
export function travel(places: Place[], { from, within, travel: t }: Leg) {
	const a = places[from]!;
	const b = places[from + 1];
	const here = between(a.top, { ...a.top, ...a.bottom }, within);
	const presence = places.map((_, i) =>
		i === from ? 1 - smooth(0.45, 1, t) : i === from + 1 ? smooth(0, 0.55, t) : 0
	);
	return {
		view: b ? between(here, b.top, t) : here,
		dim: b ? lerp(a.dim, b.dim, t) : a.dim,
		/** The most present of these places */
		at: (...ids: number[]) => clamp(ids.reduce((s, i) => s + presence[i]!, 0))
	};
}
