// The constellations of C: nodes are [x, y, z, brightness], edges are pairs of nodes. The camera
// looks along +y, so x is left to right, z is up and y is depth.
import { skillCategories } from '$lib/components/skills/skillsData';
import type { Shape } from '../shared/space/engine';

const rnd = (i: number) => {
	const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
	return s - Math.floor(s);
};

/** A small neural network: five layers, each node wired to its nearest three in the next */
function network(): Shape {
	const nodes: number[][] = [];
	const edges: number[][] = [];
	const layers = [5, 8, 10, 8, 4];
	let first = 0;
	layers.forEach((n, l) => {
		for (let i = 0; i < n; i++)
			nodes.push([
				(l - 2) * 1.05 + (rnd(l * 20 + i) - 0.5) * 0.3,
				(rnd(l * 31 + i + 5) - 0.5) * 1.5,
				(i - (n - 1) / 2) * (2.5 / Math.max(n - 1, 5)) + (rnd(l * 7 + i) - 0.5) * 0.12,
				0.55 + 0.45 * rnd(l + i * 3)
			]);
		if (l) {
			const before = first - layers[l - 1]!;
			for (let i = 0; i < n; i++)
				nodes
					.slice(before, first)
					.map((p, k) => ({ k: before + k, d: Math.abs(p[2]! - nodes[first + i]![2]!) }))
					.sort((a, b) => a.d - b.d)
					.slice(0, 3)
					.forEach(({ k }) => edges.push([k, first + i, 0, 0]));
		}
		first += n;
	});
	return { nodes, edges };
}

/** Two branches from one root, study to the left and work to the right */
function branches(): Shape {
	const nodes: number[][] = [[0, 0, -1.9, 1]];
	const edges: number[][] = [];
	for (const side of [-1, 1]) {
		let last = 0;
		for (let i = 1; i <= 9; i++) {
			const f = i / 9;
			nodes.push([
				side * (0.35 + 1.7 * Math.sqrt(f)),
				(rnd(i + side) - 0.5) * 0.9,
				-1.9 + 3.9 * f,
				0.7
			]);
			const me = nodes.length - 1;
			edges.push([last, me, 0, 0]);
			last = me;
			if (i % 2) {
				nodes.push([
					nodes[me]![0]! + side * (0.35 + 0.3 * rnd(i)),
					0.4,
					nodes[me]![2]! + 0.3,
					0.45
				]);
				edges.push([me, nodes.length - 1, 0, 0]);
			}
		}
	}
	return { nodes, edges };
}

/** Ten stars in a ring, one per highlighted project */
function ring(): Shape {
	const nodes = Array.from({ length: 10 }, (_, i) => {
		const a = (i / 10) * 2 * Math.PI;
		return [2.7 * Math.cos(a), 1.5 * Math.sin(a), 0.25 * Math.sin(a) - 0.1, 1];
	});
	return { nodes, edges: nodes.map((_, i) => [i, (i + 1) % 10, 0, 0]) };
}

/** Twelve constellations, one per skill category, with a star for each of its first nine skills */
function groups(sel: number): Shape {
	const nodes: number[][] = [];
	const edges: number[][] = [];
	skillCategories.forEach((c, g) => {
		const cx = ((g % 4) - 1.5) * 1.5 + (rnd(g) - 0.5) * 0.4;
		const cz = (1 - Math.floor(g / 4)) * 1.15 + (rnd(g + 40) - 0.5) * 0.3;
		const cy = (rnd(g + 80) - 0.5) * 1.2;
		const light = sel < 0 ? 0.75 : sel === g ? 1.7 : 0.08;
		const hub = nodes.length;
		nodes.push([cx, cy, cz, light]);
		for (let i = 0; i < Math.min(9, c.icons.length); i++) {
			// an open curl, different for each group
			const a = g * 2.1 + i * (g % 2 ? 0.62 : -0.62);
			const r = 0.2 + 0.045 * i + 0.09 * rnd(g * 9 + i);
			nodes.push([
				cx + r * Math.cos(a),
				cy + 0.2 * Math.sin(a * 2),
				cz + r * Math.sin(a),
				light * 0.8
			]);
			edges.push([i ? nodes.length - 2 : hub, nodes.length - 1, 0, 0]);
		}
	});
	return { nodes, edges };
}

/** Everything gathers into one star */
const single: Shape = { nodes: [[0, 0, 0, 5]], edges: [] };

const byCategory = new Map<number, Shape>();
const skills = (sel: number) => {
	if (!byCategory.has(sel)) byCategory.set(sel, groups(sel));
	return byCategory.get(sel)!;
};
const fixed = [null, network(), branches(), ring()];
/** The shape of a place; the galaxy is "no constellation" */
export const shapeOf = (place: number, sel: number) =>
	place === 4 ? skills(sel) : place === 5 ? single : fixed[place]!;
