/** How the mascot moves inside the viewport (px, px/s, radians): thrown about, and flying by itself. */

export interface Body {
	x: number;
	y: number;
	vx: number;
	vy: number;
	angle: number;
	spin: number;
}

export interface Bounds {
	width: number;
	height: number;
	radius: number;
	/** Ceiling (e.g. below the navbar) */
	top: number;
}

const GRAVITY = 2200;
const RESTITUTION = 0.72;
const AIR_DRAG = 0.35;
const FLOOR_FRICTION = 0.82;
const SPIN_DECAY = 1.6;

/** Advances the body one step; returns the strongest wall impact speed (px/s), 0 if none. */
export function step(b: Body, dt: number, bounds: Bounds): number {
	const { width, height, radius: r, top } = bounds;
	b.vy += GRAVITY * dt;
	const drag = Math.exp(-AIR_DRAG * dt);
	b.vx *= drag;
	b.vy *= drag;
	b.x += b.vx * dt;
	b.y += b.vy * dt;

	let impact = 0;
	if (b.x < r || b.x > width - r) {
		impact = Math.max(impact, Math.abs(b.vx));
		b.x = b.x < r ? r : width - r;
		b.vx = -b.vx * RESTITUTION;
		b.spin = -b.spin * 0.6 + (b.vy / r) * 0.3;
	}
	if (b.y < top + r) {
		impact = Math.max(impact, Math.abs(b.vy));
		b.y = top + r;
		b.vy = -b.vy * RESTITUTION;
	}
	if (b.y > height - r) {
		impact = Math.max(impact, Math.abs(b.vy));
		b.y = height - r;
		b.vy = -b.vy * RESTITUTION;
		b.vx *= FLOOR_FRICTION;
		b.spin = b.vx / r; // rolls along the floor
	}
	b.angle += b.spin * dt;
	b.spin *= Math.exp(-SPIN_DECAY * dt);
	return impact;
}

/** On the floor and nearly still */
export function isResting(b: Body, bounds: Bounds): boolean {
	return b.y >= bounds.height - bounds.radius - 1 && Math.abs(b.vy) < 80 && Math.abs(b.vx) < 30;
}

/** A trip from one resting place to another, checked by scripts/check-flight.ts */
export interface Flight {
	from: Point;
	/** Speed it already had: a change of mind on the way bends the path, it never breaks it */
	v0: Point;
	/** Direction of travel */
	dir: Point;
	/** How far the path bows out to one side, at its middle */
	bow: Point;
	/** How far it draws back before leaving (px) */
	wind: number;
	/** Share of the time it takes to gather itself before leaving */
	wait: number;
	t: number;
	duration: number;
	/** Its eyes have left the way ahead */
	looked: boolean;
}
export interface Point {
	x: number;
	y: number;
}

/** No two trips are quite the same: `rnd` varies their length and their curve */
export function planFlight(b: Body, to: Point, bounds: Bounds, rnd = Math.random): Flight {
	const dx = to.x - b.x;
	const dy = to.y - b.y;
	const dist = Math.hypot(dx, dy) || 1;
	const dir = { x: dx / dist, y: dy / dist };
	/** 1 when it leaves from rest, 0 when it is already on its way */
	const calm = Math.max(0, 1 - Math.hypot(b.vx, b.vy) / 250);

	// Sideways it hops over the page; up and down it swings out towards the middle
	let side = { x: -dir.y, y: dir.x };
	const mid = { x: b.x + dx / 2, y: b.y + dy / 2 };
	const flip = Math.abs(dx) > Math.abs(dy) ? side.y > 0 : side.x * (bounds.width / 2 - mid.x) < 0;
	if (flip) side = { x: -side.x, y: -side.y };
	const room =
		side.y < 0 ? mid.y - bounds.top - bounds.radius : bounds.height - bounds.radius - mid.y;
	const most = Math.abs(side.y) > 0.1 ? Math.max(0, room / Math.abs(side.y)) : Infinity;
	const bow = Math.min(dist * 0.15, 140, most) * (0.7 + 0.3 * rnd());
	return {
		from: { x: b.x, y: b.y },
		v0: { x: b.vx, y: b.vy },
		dir,
		bow: { x: side.x * bow, y: side.y * bow },
		wind: Math.min(22, dist * 0.05) * calm,
		wait: 0.14 * calm,
		t: 0,
		looked: false,
		duration: Math.min(1.9, 0.85 + dist / 1500) * (0.92 + 0.16 * rnd())
	};
}

/** A smooth bump between two moments, flat at both ends */
const swell = (x: number, a: number, b: number) =>
	x <= a || x >= b ? 0 : Math.sin((Math.PI * (x - a)) / (b - a)) ** 2;

/** Where it is after `f.t` seconds; `to` may drift on the way */
export function flightAt(f: Flight, to: Point): Point {
	const u = Math.min(1, f.t / f.duration);
	// Leaves briskly, brakes at length and comes to rest once, without swinging back
	const k = Math.max(0, (u - f.wait) / (1 - f.wait)) ** 0.7;
	const gone = k * k * k * (10 - 15 * k + 6 * k * k);
	const coast = f.duration * u * (1 - u * u * (6 - 8 * u + 3 * u * u));
	const bow = 64 * (k * (1 - k)) ** 3;
	const back = f.wind * swell(u, 0, 0.3);
	const at = (a: 'x' | 'y') =>
		f.from[a] + (to[a] - f.from[a]) * gone + f.v0[a] * coast + f.bow[a] * bow - f.dir[a] * back;
	return { x: at('x'), y: at('y') };
}
