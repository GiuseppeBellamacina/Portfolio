// bun scripts/check-carry.ts: carried, he gets angry by degrees
import assert from 'node:assert/strict';
import { createCarry } from '../src/lib/components/mascot/carry';

// One fast move across the screen is not a shake
const calm = createCarry();
calm.lift(100_000);
assert.equal(calm.feel(2000, 0, 100_500), 0);
assert.equal(calm.feel(300, 0, 103_000), 0);
// Held long enough: uneasy, then angry
assert.equal(calm.feel(0, 0, 105_000), 1);
assert.equal(calm.feel(0, 0, 110_000), 2);
// Left in peace he forgets
calm.lift(200_000);
assert.equal(calm.feel(0, 0, 200_100), 0);

// Shaken, he gets there much sooner
const shaken = createCarry();
shaken.lift(100_000);
const moods = Array.from({ length: 16 }, (_, i) =>
	shaken.feel(i % 2 ? -1500 : 1500, 0, 100_000 + (i + 1) * 150)
);
assert(moods.indexOf(1) > 2 && moods.indexOf(2) > moods.indexOf(1), moods.join(''));
console.log('carry: ok');
