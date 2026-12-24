// C, "Costellazione": one sky. The camera barely moves; it is the stars that find a new order.
import { KIND } from '../shared/space/engine';
import { travel, view, type Place } from '../shared/space/places';
import type { SceneOf } from '../shared/space/Sky.svelte';
import { shapeOf } from './shapes';

export const scene: SceneOf = ({ leg, time, hero, light, sel }) => {
	const sway = -Math.PI / 2 + Math.sin(time * 0.07) * 0.16;
	// Phones see the middle of each constellation, from further away
	const far = light ? 1.7 : 1;
	const places: Place[] = [
		{
			top: view([0, 0, 0], light ? 3.3 : 1.75, light ? 0.85 : 0.7, {
				center: light ? [0, 0.25] : [0.3, 0.34]
			}),
			dim: 1
		},
		{
			top: view([0, 0, 0], 4.6 * far, 0.05, { az: sway, center: light ? [0, 0] : [0.42, 0] }),
			dim: 0.95
		},
		{ top: view([0, 0, 0], 5.4 * far, 0.02, { az: sway }), bottom: { dist: 4.2 * far }, dim: 0.42 },
		{ top: view([0, 0, 0], 5.2 * far, 0.3, { az: sway }), dim: 0.9 },
		{ top: view([0, 0, 0], 5.6 * far, 0.04, { az: sway }), dim: 0.7 },
		{ top: view([0, 0, 0], 4 * far, 0, { center: [0, 0.36] }), dim: 1 }
	];
	const { view: v, dim, at } = travel(places, leg);
	const next = Math.min(leg.from + 1, 5);
	return {
		view: v,
		dim,
		galaxy: Math.max(0, at(0) * (1 - 2.2 * (leg.from === 0 ? leg.travel : 1))),
		shapes: [shapeOf(leg.from, sel), shapeOf(next, sel)],
		layers: [
			{ kind: KIND.field, count: 26_000, gain: 1.3 - 0.8 * at(0) },
			{
				kind: KIND.constellation,
				count: 350_000,
				gain: 0.42 + 0.58 * at(0),
				blend: leg.travel
			}
		],
		bodies: [{ kind: 1, at: [0, 0, 0], radius: 0.24 * at(5) + 0.001, tone: 0.22, weight: at(5) }]
	};
};
