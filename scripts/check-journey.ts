// bun scripts/check-journey.ts: the camera stays put when the page changes size, and still ends
// up where the scroll says
import assert from 'node:assert/strict';
import { createJourney, PLACES } from '../src/lib/components/space/journey';
import { tooFast } from '../src/lib/components/space/math';

let heights = [900, 900, 2400, 1800, 1200, 900];
const g = globalThis as Record<string, unknown>;
g.scrollY = 0;
g.innerHeight = 900;
g.document = {
	body: {},
	getElementById: (id: string) => {
		const i = PLACES.indexOf(id as (typeof PLACES)[number]);
		const top = heights.slice(0, i).reduce((a, b) => a + b, 0) - (g.scrollY as number);
		return { offsetHeight: heights[i], getBoundingClientRect: () => ({ top }) };
	}
};

const journey = createJourney(false);
const settle = () => {
	for (let k = 0; k < 300; k++) journey.step(1 / 60);
	return journey.now;
};
const same = (a: typeof journey.now, b: typeof journey.now) =>
	a.from === b.from && Math.abs(a.within - b.within) < 1e-6 && Math.abs(a.travel - b.travel) < 1e-6;

for (const at of [0, 500, 1300, 2500, 3400, 4400, 6000, 7200]) {
	g.scrollY = at;
	const before = settle();
	heights = [900, 1000, 2650, 1700, 1300, 900];
	g.scrollY = at + 100; // the browser moves the scroll to keep the text in place
	assert(same(journey.step(1 / 60), before), `still at ${at}`);
	// Scrolling closes the gap
	for (const y of [at - 800, at + 900, at]) {
		g.scrollY = Math.max(0, y);
		settle();
	}
	const after = settle();
	assert(same(after, createJourney(false).step(0)), `back in step at ${at}`);
	heights = [900, 900, 2400, 1800, 1200, 900];
}
// Only a fast screen that is not kept up with is held to 60 fps
assert(!tooFast(Array(90).fill(8.3)), 'holding 120');
assert(!tooFast(Array(90).fill(16.7)), 'a 60 Hz screen');
assert(
	tooFast([8.3, 8.3, 8.3, 8.3, 8.3, 8.3, 8.3, 8.3, 8.3, 8.3, ...Array(80).fill(16.7)]),
	'120 Hz'
);
console.log('journey: ok');
