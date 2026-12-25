// bun scripts/check-flight.ts: Turi's trips start and end where they should, without jolts
import assert from 'node:assert/strict';
import { flightAt, planFlight, type Body } from '../src/lib/components/mascot/physics';

const bounds = { width: 1760, height: 870, radius: 54, top: 62 };
const spots = [
	{ x: 1620, y: 690 }, // home
	{ x: 1597, y: 152 }, // on the terminal
	{ x: 119, y: 478 }, // experience
	{ x: 1620, y: 206 }, // projects
	{ x: 119, y: 592 }, // skills
	{ x: 119, y: 154 } // contact
];
const DT = 1 / 120;

/** Flies there for up to `stop` seconds and returns the body, checking every step */
function fly(b: Body, to: { x: number; y: number }, stop = Infinity) {
	const f = planFlight(b, to, bounds);
	while (f.t < Math.min(f.duration, stop)) {
		f.t += DT;
		const p = flightAt(f, to);
		const vx = (p.x - b.x) / DT;
		const vy = (p.y - b.y) / DT;
		assert(Math.hypot(vx - b.vx, vy - b.vy) < 220, 'no jolts');
		assert(Math.hypot(vx, vy) < 3200, 'no dashes');
		const left = Math.hypot(p.x - to.x, p.y - to.y);
		if (f.t > f.duration * 0.6)
			assert(left <= Math.hypot(b.x - to.x, b.y - to.y) + 1e-6, 'settles without swinging back');
		b = { ...b, x: p.x, y: p.y, vx, vy };
		assert(p.y > bounds.top && p.y < bounds.height - 40, `stays on screen (${Math.round(p.y)})`);
	}
	return b;
}

for (const from of spots)
	for (const to of spots) {
		if (from === to) continue;
		const rest = { ...from, vx: 0, vy: 0, angle: 0, spin: 0 };
		const end = fly(rest, to);
		assert(Math.hypot(end.x - to.x, end.y - to.y) < 1, 'arrives');
		assert(Math.hypot(end.vx, end.vy) < 60, 'and stops');
		// Called back halfway: it turns round without a jolt
		const back = fly(fly(rest, to, 0.7), from);
		assert(Math.hypot(back.x - from.x, back.y - from.y) < 1, 'comes back');
	}
console.log('Flight ok');
