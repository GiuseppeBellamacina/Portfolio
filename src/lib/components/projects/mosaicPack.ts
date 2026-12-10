export type TileSize = 's' | 'm' | 'l';
export type Placed<T> = { item: T; x: number; y: number; w: number; h: number };

// Columns x rows (rows of the mosaic grid); every height is even so steps between columns are too
const DIM: Record<TileSize, [number, number]> = { s: [1, 2], m: [2, 4], l: [3, 6] };

/**
 * Skyline packing for the project mosaic: always fills the lowest, leftmost run of columns
 * with the first remaining tile (in the given order) that fits it, preferring one that leaves
 * a leftover run the remaining tiles can still fill. A tile wider than any run left shrinks to
 * it, and the bottom tiles are finally stretched to a flat edge, so the grid has no holes.
 * Returned in reading order.
 */
export function packMosaic<T>(items: { item: T; size: TileSize }[], cols: number): Placed<T>[] {
	// The first try follows the given order exactly; if it leaves a hole (a wide tile half covered
	// at the end), a few tries with a random skip in the picks, keeping the best
	let best = pack(items, cols, 0);
	for (let i = 0; i < 60 && holes(best, cols); i++) {
		const next = pack(items, cols, 0.25);
		if (holes(next, cols) < holes(best, cols)) best = next;
	}
	return best;
}

function pack<T>(items: { item: T; size: TileSize }[], cols: number, skip: number): Placed<T>[] {
	const top = new Array<number>(cols).fill(0);
	const rest = items.map((i) => ({ ...i, w: Math.min(DIM[i.size][0], cols), h: DIM[i.size][1] }));
	const placed: Placed<T>[] = [];

	while (rest.length) {
		// Lowest column, leftmost; the run is the columns next to it at the same height
		const low = Math.min(...top);
		const x = top.indexOf(low);
		let run = 1;
		while (x + run < cols && top[x + run] === low) run++;

		const fits = (r: (typeof rest)[number]) => r.w <= run;
		const leftoverOk = (r: (typeof rest)[number]) => {
			const left = run - r.w;
			return left === 0 || rest.some((o) => o !== r && o.w <= left);
		};
		const ok = (r: (typeof rest)[number]) => fits(r) && leftoverOk(r) && Math.random() >= skip;
		let pick = rest.find(ok) ?? rest.find((r) => fits(r) && leftoverOk(r)) ?? rest.find(fits);
		let w: number;
		if (pick) w = pick.w;
		else {
			// Everything is wider than the run: shrink the first tile to it
			pick = rest[0];
			w = run;
		}
		rest.splice(rest.indexOf(pick), 1);
		placed.push({ item: pick.item, x, y: low, w, h: pick.h });
		for (let c = x; c < x + w; c++) top[c] = low + pick.h;
	}

	// Flat bottom edge: a tile with nothing above any of its columns grows down to the tallest column
	const bottom = Math.max(...top);
	for (const p of placed) {
		let free = true;
		for (let c = p.x; c < p.x + p.w; c++) free &&= top[c] === p.y + p.h;
		if (free) p.h += bottom - (p.y + p.h);
	}

	// A tile half covered at the end leaves a pocket beside the one above it: that one widens into it
	const rows = bottom;
	const used = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
	const mark = (p: Placed<T>, v: boolean) => {
		for (let r = p.y; r < p.y + p.h; r++) for (let c = p.x; c < p.x + p.w; c++) used[r][c] = v;
	};
	placed.forEach((p) => mark(p, true));
	const empty = (c: number, p: Placed<T>) => {
		if (c < 0 || c >= cols) return false;
		for (let r = p.y; r < p.y + p.h; r++) if (used[r][c]) return false;
		return true;
	};
	for (const p of placed)
		for (let grown = true; grown; ) {
			grown = false;
			if (empty(p.x + p.w, p)) (p.w++, (grown = true));
			else if (empty(p.x - 1, p)) (p.x--, p.w++, (grown = true));
			if (grown) mark(p, true);
		}

	return placed.sort((a, b) => a.y - b.y || a.x - b.x);
}

// Self-check: no empty cell inside the grid, no overlap, for every column count
export function holes<T>(placed: Placed<T>[], cols: number): number {
	const rows = Math.max(...placed.map((p) => p.y + p.h));
	const g = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
	for (const p of placed)
		for (let r = p.y; r < p.y + p.h; r++) for (let c = p.x; c < p.x + p.w; c++) g[r][c]++;
	return g.flat().filter((n) => n !== 1).length;
}
