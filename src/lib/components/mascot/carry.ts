// How he takes being carried: surprised at first, then uneasy, angry only if it goes on. Time in
// the hand counts, and every quick change of direction counts on top of it

/** 0 surprised, 1 uneasy, 2 angry */
export type Mood = 0 | 1 | 2;

const UNEASY = 4; // seconds in the hand
const ANGRY = 9;
const SHAKE = 0.8; // what one shake is worth, in seconds
const FAST = 700; // px/s: slower turns are just moving him

export function createCarry() {
	let score = 0;
	let last = 0;
	let dir = [0, 0];

	return {
		/** Picked up: what had built up fades with the time he was left in peace */
		lift(now: number) {
			score = Math.max(0, score - (now - last) / 1000);
			last = now;
			dir = [0, 0];
		},
		/** Every frame while he is held, with the speed of the hand */
		feel(vx: number, vy: number, now: number): Mood {
			score += (now - last) / 1000;
			last = now;
			for (const [axis, v] of [vx, vy].entries()) {
				if (Math.abs(v) < FAST) continue;
				if (dir[axis] === -Math.sign(v)) score += SHAKE;
				dir[axis] = Math.sign(v);
			}
			return score >= ANGRY ? 2 : score >= UNEASY ? 1 : 0;
		}
	};
}
