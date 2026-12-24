// B, "Zoom cosmico": you never travel, the scale changes. Everything is nested around one star of
// the galaxy's arm: its system is 45 times smaller than the galaxy, its giant 10 times smaller again.
import { KIND, type Body } from '../shared/space/engine';
import { add, lerp, smooth, type V3 } from '../shared/space/math';
import { travel, view, type Place } from '../shared/space/places';
import type { SceneOf } from '../shared/space/Sky.svelte';

const STAR: V3 = [0.5, -0.32, 0.01];
const S = 0.022; // size of the star's system
const INNER = 1.75 * S; // the two rings of small bodies: studies on the inner one, work on the outer
const OUTER = 2.7 * S;
/** Entries of experienceData.ts: which ring each planet runs on */
const RING = [INNER, OUTER, OUTER, INNER, INNER];
const GIANT = add(STAR, [0.36 * OUTER * 3, -0.93 * OUTER * 3, 0.004]);
const R = 0.011; // the giant's radius
const FRONT = -Math.PI / 2;

/** Which entry is in front, 0..4, resting on each one for a while */
export const entryAt = (within: number) => {
	const f = within * 4.999;
	const i = Math.min(4, Math.floor(f));
	return Math.min(4, i + smooth(0.62, 1, f - i));
};

export const scene: SceneOf = ({ leg, time, hero, light, sel }) => {
	const narrow = innerWidth < 960;
	const places: Place[] = [
		{ top: view([0, 0, 0], light ? 3.3 : 1.62, light ? 0.8 : 0.72, { center: hero }), dim: 1 },
		{
			top: view(STAR, 0.42, 0.62, { center: [0.78, -0.55] }),
			bottom: { dist: 0.32, el: 0.55 },
			dim: 0.6
		},
		{
			top: view(STAR, 0.15, 0.46, { center: narrow ? [0, 0.3] : [0.44, 0.0] }),
			dim: narrow ? 0.5 : 0.95
		},
		{ top: view(GIANT, 0.05, 0.2, { center: [0, 0.12] }), dim: narrow ? 0.4 : 0.85 },
		{ top: view(GIANT, 0.03, 0.09, { center: [-0.95, 0.25], roll: 0.2 }), dim: narrow ? 0.3 : 0.5 },
		{ top: view(add(GIANT, [0, 0, R]), 0.0135, 0.035, { center: [0, -0.32] }), dim: 1 }
	];
	const { view: v, dim, at } = travel(places, leg);
	const past = leg.from > 2 ? 1 : leg.from < 2 ? 0 : leg.within;
	const f = entryAt(past);
	const system = at(2);
	const planets: Body[] = RING.map((r, i) => {
		const a = FRONT + (i - f) * 1.02 + 0.03 * Math.sin(time * 0.4 + i);
		const near = Math.max(0, 1 - Math.abs(i - f));
		return {
			kind: r === INNER ? 3 : 2,
			at: add(STAR, [r * Math.cos(a), r * Math.sin(a), 0]),
			radius: S * lerp(0.13, r === INNER ? 0.3 : 0.24, near),
			tone: 0.18 + 0.13 * i,
			seed: i * 3 + 1,
			axis: [0.3, 0.1, 1],
			sun: add(STAR, [-0.02, -0.075, 0.05]),
			weight: system
		};
	});
	return {
		view: v,
		dim,
		sel,
		galaxy: at(0, 1) * (1 - 0.7 * at(2)) + 0.12 * at(2),
		layers: [
			{ kind: KIND.field, count: 30_000, gain: 1.7 - 1.1 * at(0) },
			{ kind: KIND.galaxy, count: 350_000, gain: at(0, 1) * (1 - at(2)) + 0.5 * at(2) },
			{ kind: KIND.belt, count: 70_000, gain: 0.8 * at(2), at: STAR, scale: S },
			{
				kind: KIND.clusters,
				count: 50_000,
				gain: at(4),
				at: add(GIANT, [0.012, 0.03, 0.001]),
				scale: 0.011
			}
		],
		bodies: [
			{ kind: 1, at: STAR, radius: 0.34 * S, tone: 0.2, weight: at(1, 2, 3, 4, 5) },
			...(system > 0.01 ? planets : []),
			...(at(3, 4, 5) > 0.01
				? [
						{
							kind: 2 as const,
							at: GIANT,
							radius: R,
							tone: 0.4,
							seed: 2,
							axis: [0.32, -0.12, 1] as V3,
							ring: lerp(2.25, 0, smooth(0.2, 0.8, at(5))),
							sun: leg.from >= 4 ? STAR : add(GIANT, [-0.06, -0.05, 0.05]),
							weight: at(3, 4, 5)
						}
					]
				: [])
		]
	};
};
