// bun scripts/check-words.ts: Turi's bubble covers nothing where there is room for it, and he
// has something to say about every project
import assert from 'node:assert/strict';
import { projectLines } from '../src/lib/components/mascot/mascotData';
import {
	covered,
	findSpot,
	spotBox,
	type Around,
	type Box
} from '../src/lib/components/mascot/words';
import { projects } from '../src/lib/components/projects/projectsData';

const box = (left: number, top: number, right: number, bottom: number): Box => ({
	left,
	top,
	right,
	bottom
});
// A line of 80 letters at the five widths the site tries
const sizes = [290, 250, 210, 180, 150].map((w) => ({
	w,
	h: 20 + 24 * Math.ceil(80 / Math.floor((w - 29) / 8.7))
}));
const cases: Record<string, Around> = {
	'between the bio and the snowy terminal, 1440': {
		x: 787,
		y: 342,
		half: 77,
		view: box(8, 78, 1412, 892),
		avoid: [box(72, 252, 682, 457), box(72, 489, 682, 947), box(892, 0, 1440, 900)]
	},
	'the same, 1920': {
		x: 1218,
		y: 410,
		half: 77,
		view: box(8, 78, 1892, 1072),
		avoid: [box(146, 375, 1040, 598), box(146, 639, 1086, 965), box(1350, 0, 1920, 1080)]
	},
	'the same, 1100': {
		x: 565,
		y: 289,
		half: 60,
		view: box(8, 78, 1072, 752),
		avoid: [box(55, 194, 480, 367), box(55, 399, 480, 1038), box(650, 0, 1100, 760)]
	},
	'the hero, with the photo above him': {
		x: 1289,
		y: 700,
		half: 77,
		view: box(8, 94, 1412, 892),
		avoid: [box(920, 330, 1170, 600), box(108, 290, 780, 640)]
	},
	'the corner of the contacts': {
		x: 119,
		y: 160,
		half: 77,
		view: box(8, 78, 1412, 892),
		avoid: [box(230, 300, 770, 760)]
	},
	'two bots side by side': {
		x: 1290,
		y: 200,
		half: 77,
		view: box(8, 78, 1412, 892),
		avoid: [box(1040, 123, 1194, 277)]
	}
};
for (const [name, c] of Object.entries(cases)) {
	const spot = findSpot(c, sizes);
	const b = spotBox(c, spot);
	const self = box(c.x - c.half, c.y - c.half, c.x + c.half, c.y + c.half);
	assert.equal(covered(b, [self, ...c.avoid]), 0, `${name}: covers something`);
	assert(
		b.left >= c.view.left &&
			b.right <= c.view.right &&
			b.top >= c.view.top &&
			b.bottom <= c.view.bottom,
		`${name}: leaves the window`
	);
	console.log(`${name}: ${spot.w}x${spot.h} at ${Math.round(b.left)}, ${Math.round(b.top)}`);
}
// No room at all: it goes on a text, but never on his face
const duo = cases['two bots side by side']!;
const { x, y, half } = duo;
const spot = findSpot({ ...duo, avoid: [box(0, 0, 1440, 900)] }, sizes);
assert.equal(
	covered(spotBox(duo, spot), [box(x - half, y - half, x + half, y + half)]),
	0,
	'no room: covers him'
);
// Every project on the site has a line, in both languages
for (const l of ['it', 'en'] as const)
	assert.deepEqual(
		Object.keys(projectLines[l]).sort(),
		projects.map((p) => p.title).sort(),
		`projectLines.${l} in mascotData.ts: not the projects of projectsData.ts`
	);
console.log('words: ok');
