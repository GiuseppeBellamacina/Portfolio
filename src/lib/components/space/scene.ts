// The trip, one place per section. The hero and About stay inside the galaxy, going down into
// one of its arms; then the camera leaves it and everything lies ahead along +y, up to the black hole.
import { KIND, type Body, type Scene } from './engine';
import type { Leg } from './journey';
import { add, basis, between, cross, scale, sub, type V3 } from './math';
import { travel, view, type Place } from './places';

export interface SkyState {
	leg: Leg;
	/** Centre of the hero's photo on screen, -1..1 */
	hero: [number, number];
	/** Phones and touch screens */
	light: boolean;
	/** Selected skill category, or -1 */
	sel: number;
}

const ARM: V3 = [0.5, -0.32, 0.01];
const NEBULA: V3 = [0.5, 8, 1.1];
const SYSTEM: V3 = [2, 18, 0.2];
const SUN = add(SYSTEM, [-3.4, 5, 1.9]);
const GIANT = add(SYSTEM, [3.1, -1.2, -0.75]);
const WORLD = add(SYSTEM, [-3, -0.6, -1]);
/** Both planets and the asteroid belt circle the sun on one plane, as in a real system */
const ORBITS = cross(sub(WORLD, SUN), sub(GIANT, SUN));
const CLUSTERS: V3 = [0, 29, 1.4];

// The hole lies on the camera's line of sight in the skills section, so flying to it means
// pointing at it all the way while the distance shrinks: it grows at an even pace.
// From there it must look FAR away, but a flight that long would smear every star on the first
// notch of the wheel: the camera covers FLIGHT, and the hole is as much smaller at the start
const FAR = 100;
const FLIGHT = 16;
/** Stars keep the size they have among the clusters, however far the hole is */
const FOCUS = 3.5;
const skillsView = view(CLUSTERS, FOCUS, 0.12);
const skillsCamera = basis(skillsView);
const HOLE = add(skillsCamera.pos, scale(skillsCamera.fwd, FLIGHT));
/** Size of the hole's radius in the world */
const HOLE_RADIUS = 0.4;

export function scene({ leg, hero, light, sel }: SkyState): Scene {
	const narrow = innerWidth < 960;
	const arrival = narrow
		? view(HOLE, 11, 0.16, { roll: -0.27, center: [0, 0.42] })
		: view(HOLE, 4.35, 0.16, { roll: -0.27, center: [0.72, 0.3] });
	const places: Place[] = [
		{ top: view([0, 0, 0], light ? 3.3 : 1.62, light ? 0.8 : 0.72, { center: hero }), dim: 1 },
		{
			top: view(ARM, 0.42, 0.62, { center: narrow ? [0.6, -0.7] : [0.1, -0.72] }),
			bottom: { dist: 0.32, el: 0.55 },
			dim: 0.6
		},
		{
			top: view(NEBULA, 3.1, 0.02),
			bottom: { dist: 1.9, roll: -0.2, target: add(NEBULA, [-0.4, 0.4, 0.1]) },
			dim: 0.55
		},
		{
			// A phone is too narrow for the whole system: it sees the sun and its belt, above the title.
			// It aims beside the sun, or the way to the clusters would graze it
			top: narrow
				? view(add(SUN, [2.6, 0, 0]), 17, 0.24, {
						center: [0.45 + (0.37 * innerHeight) / innerWidth, 0.56]
					})
				: view(SYSTEM, 6.2, 0.24),
			bottom: { el: 0.16 },
			dim: 0.85
		},
		{ top: skillsView, dim: 0.8 },
		{ top: arrival, dim: narrow ? 0.75 : 1 }
	];
	const { view: v, dim, at } = travel(places, leg);
	const system = at(3);
	/** How much of the flight to the hole is behind us */
	const flown = leg.from < 4 ? 0 : leg.from === 4 ? leg.travel : 1;
	const bodies: Body[] = [];
	if (system > 0.01)
		bodies.push(
			{ kind: 1, at: SUN, radius: 0.42, tone: 0.22, weight: system },
			{
				kind: 2,
				at: GIANT,
				radius: 0.72,
				tone: 0.42,
				seed: 2,
				axis: [0.35, -0.2, 1],
				ring: 2.1,
				sun: SUN,
				weight: system
			},
			{
				kind: 3,
				at: WORLD,
				radius: 0.34,
				tone: 0.3,
				seed: 5,
				sun: SUN,
				weight: system
			}
		);
	if (at(4, 5) > 0.01)
		bodies.push({
			kind: 4,
			at: HOLE,
			radius: HOLE_RADIUS * Math.pow(FLIGHT / FAR, 1 - flown),
			tone: 0,
			axis: [0, 0, 1],
			weight: at(4, 5)
		});
	return {
		view: leg.from === 4 ? between(view(HOLE, FLIGHT, 0.12), arrival, leg.travel) : v,
		focus: leg.from >= 4 ? FOCUS : v.dist,
		dim,
		sel,
		hole: leg.from >= 3,
		galaxy: at(0, 1),
		nebula: { at: NEBULA, radius: 2.3, weight: at(2) },
		layers: [
			{ kind: KIND.field, count: 30_000, gain: 1.8 - 1.2 * at(0) },
			{ kind: KIND.galaxy, count: 350_000, gain: at(0, 1) },
			{ kind: KIND.nebula, count: 90_000, gain: 1.5 * at(2), at: NEBULA },
			{ kind: KIND.belt, count: 60_000, gain: system, at: SUN, axis: ORBITS },
			{ kind: KIND.clusters, count: 60_000, gain: at(4), at: CLUSTERS, size: 1.15 }
		],
		bodies
	};
}
