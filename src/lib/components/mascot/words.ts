// Where Turi's bubble goes: the first free place around him, from the widest bubble to the
// narrowest. Pure: Mascot.svelte says what is on screen. Check: bun scripts/check-words.ts
export interface Box {
	left: number;
	top: number;
	right: number;
	bottom: number;
}
/** The bubble's corner, from the middle of the bot, and its size */
export interface Spot {
	dx: number;
	dy: number;
	w: number;
	h: number;
}
export interface Around {
	/** The middle of the bot that speaks, and half of its visible size */
	x: number;
	y: number;
	half: number;
	/** Where the bubble may be */
	view: Box;
	/** What it must not cover: texts, the terminal, the bots */
	avoid: Box[];
}

const GAP = 6;
/** The × sticks out of the top right corner */
const CLOSE = 13;

export function spotBox(at: { x: number; y: number }, s: Spot): Box {
	const left = at.x + s.dx;
	const top = at.y + s.dy;
	return { left, top, right: left + s.w, bottom: top + s.h };
}

/** Square pixels it would cover */
export function covered(b: Box, avoid: Box[]) {
	let sum = 0;
	for (const a of avoid) {
		const w = Math.min(b.right + CLOSE, a.right) - Math.max(b.left - GAP / 2, a.left);
		const h = Math.min(b.bottom + GAP / 2, a.bottom) - Math.max(b.top - CLOSE, a.top);
		if (w > 0 && h > 0) sum += w * h;
	}
	return sum;
}

/** `sizes`: the whole line set in narrower and narrower bubbles */
export function findSpot(
	{ x, y, half, view, avoid }: Around,
	sizes: { w: number; h: number }[]
): Spot {
	const self = [{ left: x - half, top: y - half, right: x + half, bottom: y + half }];
	/** Towards the middle of the page */
	const inwards = x > (view.left + view.right) / 2 ? -1 : 1;
	let best: Spot | null = null;
	let least = Infinity;
	// Close to him if it can be; dropped on a text, he speaks from the nearest free place
	for (const away of [0, 50, 100, 150]) {
		for (const { w, h } of sizes) {
			/** Leaning to a side, its near edge stays just past the middle of the bot */
			const lean = (side: number) => (side < 0 ? x + half / 2 - w : x - half / 2);
			const beside = (side: number) => (side < 0 ? x - half - CLOSE - w : x + half + GAP);
			const above = y - half - GAP - h - away;
			const below = y + half + GAP + CLOSE + away;
			/** In the middle, counting the × */
			const centred = x - (w + CLOSE - GAP / 2) / 2;
			const places = [
				[lean(inwards), above],
				[beside(inwards), y - h / 2 - away],
				[centred, above],
				[beside(inwards), y - half],
				[beside(inwards), y - h / 2 + away],
				[centred, below],
				[lean(inwards), below],
				[lean(-inwards), above],
				[beside(-inwards), y - h / 2 - away],
				[beside(-inwards), y - h / 2 + away],
				[lean(-inwards), below]
			];
			for (const [px, py] of places) {
				const left = Math.max(view.left, Math.min(view.right - w, px!));
				const top = Math.max(view.top, Math.min(view.bottom - h, py!));
				const spot = { dx: left - x, dy: top - y, w, h };
				const box = spotBox({ x, y }, spot);
				// With no free place, better on a text than on his face
				const cost = covered(box, avoid) + 20 * covered(box, self);
				if (cost === 0) return spot;
				if (cost < least) {
					least = cost;
					best = spot;
				}
			}
		}
	}
	return best!;
}
