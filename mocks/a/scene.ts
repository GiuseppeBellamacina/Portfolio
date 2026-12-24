// A, "Traversata": one uninterrupted flight. The places lie one after the other along +y and the
// camera always looks ahead, so the next one shows up far away before you get there.
import { KIND } from '../shared/space/engine';
import { add, type V3 } from '../shared/space/math';
import { travel, view, type Place } from '../shared/space/places';
import type { SceneOf } from '../shared/space/Sky.svelte';

const ARM: V3 = [0.55, -0.1, 0.03];
const NEBULA: V3 = [0.5, 8, 1.1];
const SYSTEM: V3 = [2, 18, 0.2];
const CLUSTERS: V3 = [0, 29, 1.4];
const HOLE: V3 = [0, 40, 0];
const SUN = add(SYSTEM, [-3.4, 5, 1.9]);

export const scene: SceneOf = ({ leg, time, hero, light, sel }) => {
	const places: Place[] = [
		{ top: view([0, 0, 0], light ? 3.16 : 1.48, light ? 0.82 : 0.606, { center: hero }), dim: 1 },
		{
			top: view(ARM, 0.72, 0.3, { roll: 0.12 }),
			bottom: { dist: 0.5, el: 0.2, target: add(ARM, [0.1, 0.12, 0]) },
			dim: 0.62
		},
		{
			top: view(NEBULA, 3.1, 0.02),
			bottom: { dist: 1.9, roll: -0.2, target: add(NEBULA, [-0.4, 0.4, 0.1]) },
			dim: 0.55
		},
		{ top: view(SYSTEM, 6.2, 0.24), bottom: { el: 0.16 }, dim: 0.85 },
		{
			top: view(CLUSTERS, 3.5, 0.12, { az: -Math.PI / 2 + Math.sin(time * 0.05) * 0.25 }),
			dim: 0.8
		},
		{ top: view(HOLE, 4.4, 0.42), dim: 0.9 }
	];
	const { view: v, dim, at } = travel(places, leg);
	const turn = time * 0.05;
	return {
		view: v,
		dim,
		sel,
		galaxy: at(0, 1),
		nebula: { at: NEBULA, radius: 2.3, weight: at(2) },
		layers: [
			{ kind: KIND.field, count: 30_000, gain: 1.8 - 1.2 * at(0) },
			{ kind: KIND.galaxy, count: 350_000, gain: at(0, 1) },
			{ kind: KIND.nebula, count: 90_000, gain: 1.5 * at(2), at: NEBULA },
			{ kind: KIND.belt, count: 60_000, gain: at(3), at: SYSTEM },
			{ kind: KIND.clusters, count: 60_000, gain: at(4), at: CLUSTERS, size: 1.15 },
			{ kind: KIND.swirl, count: 120_000, gain: 0.6 * at(5), at: HOLE }
		],
		bodies:
			at(3) > 0.01
				? [
						{ kind: 1, at: SUN, radius: 0.42, tone: 0.22, weight: at(3) },
						{
							kind: 2,
							at: add(SYSTEM, [3.1, -1.2, -0.75]),
							radius: 0.72,
							tone: 0.42,
							seed: 2,
							axis: [0.35, -0.2, 1],
							ring: 2.1,
							sun: SUN,
							weight: at(3)
						},
						{
							kind: 3,
							at: add(SYSTEM, [-3.2 + 0.2 * Math.cos(turn), -0.6, -1.0]),
							radius: 0.34,
							tone: 0.3,
							seed: 5,
							sun: SUN,
							weight: at(3)
						}
					]
				: []
	};
};
