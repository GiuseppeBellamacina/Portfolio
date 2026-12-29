/**
 * The bots' faces: a pose is a handful of numbers (eyelids, brows, mouth...), so one mood
 * melts into the next. It is drawn on a fine LED matrix that covers the dark screen; the
 * engine wraps that picture around the front of the body.
 */

export type Expression =
	| 'normal'
	| 'happy'
	| 'wink'
	| 'wow'
	| 'talk'
	| 'dizzy'
	| 'angry'
	| 'blink'
	| 'sad'
	| 'tear'
	| 'smug'
	| 'love'
	| 'sleepy'
	| 'think'
	| 'shy'
	| 'worried'
	| 'star'
	| 'tired'
	| 'serious'
	| 'skull'
	| 'plead'
	| 'fedup'
	| 'eyeroll'
	| 'laugh'
	| 'nervous'
	| 'meltdown';

/** A gag for the muted bot: tape over the mouth, a crossed-out speaker, or powered off */
export type Gag = 'none' | 'tape' | 'speaker' | 'off';

/** The screen, in voxels */
export const SCREEN = { w: 9, h: 7 };
/** LEDs along the side of one voxel */
const LEDS = 4;
/** Texture pixels along the side of one LED, to keep its edges crisp when tilted */
const DOT = 6;

// Units are voxels, y grows downwards. The numbers of a pose are blended, its shapes are not
const REST = {
	/** Size of the open eyes */
	w: 1.95,
	h: 2.45,
	/** Upper lid, 0 open .. 1 shut, and how much more on the eye at the right */
	lid: 0,
	lidR: 0,
	/** Lids and brows: > 0 down towards the nose (anger), < 0 down outwards (sadness) */
	slant: 0,
	lookX: 0,
	lookY: 0,
	/** Brows: how visible, how high, and how much higher the one at the right */
	brow: 0,
	browY: 0,
	browR: 0,
	/** Mouth: half its width, corners up (> 0) or down, opening, place, tilt, wobble */
	mouth: 1.1,
	smile: 0.8,
	open: 0,
	mouthX: 0,
	mouthY: 0,
	skew: 0,
	wave: 0,
	/** Extras, 0 absent .. 1 there */
	blush: 0,
	tear: 0,
	sweat: 0,
	snore: 0,
	/** Bags under the eyes */
	bags: 0,
	/** Tears of laughter, flying off both sides */
	joyTears: 0
};
type Pose = typeof REST;
// 'skull' is not an eye: the whole screen becomes one
type Eye =
	| 'open'
	| 'joy'
	| 'shut'
	| 'heart'
	| 'star'
	| 'spiral'
	| 'squeeze'
	| 'puppy'
	| 'roll'
	| 'manic'
	| 'skull';
type Face = Partial<Pose> & { eyes?: Eye; eyeR?: Eye };

export const EXPRESSIONS: Record<Expression, Face> = {
	normal: {},
	// Deadpan: half-lidded, level brows, a straight mouth
	serious: { h: 2, lid: 0.3, brow: 1, browY: -0.15, mouth: 1, smile: 0 },
	happy: { eyes: 'joy', mouth: 1.5, smile: 0.7, open: 0.75, blush: 0.6 },
	wink: { eyeR: 'joy', mouth: 1.3, smile: 1, skew: 0.3, brow: 1, browY: 0.1, browR: -0.3 },
	wow: { w: 2.1, h: 2.7, brow: 1, browY: 0.3, mouth: 0.6, smile: 0, open: 1.1, mouthY: 0.1 },
	talk: { mouth: 1.2, smile: 0.6, open: 0.6 },
	dizzy: { eyes: 'spiral', mouth: 1.6, smile: 0, wave: 0.35 },
	angry: { h: 2.1, lid: 0.22, slant: 0.75, brow: 1, browY: -0.35, mouth: 1.3, smile: -1 },
	blink: { eyes: 'shut' },
	sad: { h: 2.1, lid: 0.15, slant: -0.6, lookY: 0.2, brow: 1, mouth: 1, smile: -0.9 },
	tear: {
		h: 2,
		lid: 0.15,
		slant: -0.7,
		lookY: 0.1,
		brow: 1,
		mouth: 1.2,
		smile: -1,
		wave: 0.12,
		tear: 1
	},
	smug: {
		lid: 0.5,
		lidR: -0.12,
		lookX: 0.35,
		brow: 1,
		browY: -0.7,
		browR: 0.75,
		mouth: 1.2,
		smile: 0.6,
		mouthX: 0.4,
		skew: 0.5
	},
	love: { eyes: 'heart', mouth: 1.3, smile: 0.8, open: 0.5, blush: 0.9 },
	sleepy: { eyes: 'shut', mouth: 0.4, smile: 0, open: 0.4, snore: 1 },
	think: {
		h: 2.1,
		lid: 0.1,
		lidR: -0.1,
		lookX: 0.5,
		lookY: -0.3,
		brow: 1,
		browY: -0.1,
		browR: 0.35,
		mouth: 0.6,
		smile: -0.2,
		mouthX: 0.8,
		skew: 0.25
	},
	shy: {
		w: 1.5,
		h: 1.6,
		lookX: -0.4,
		lookY: 0.35,
		slant: -0.25,
		brow: 1,
		browY: 0.1,
		mouth: 0.6,
		smile: 0.6,
		blush: 1
	},
	worried: {
		h: 2.2,
		slant: -0.45,
		lookY: 0.1,
		brow: 1,
		browY: 0.2,
		mouth: 1.2,
		smile: -0.2,
		wave: 0.25,
		sweat: 1
	},
	star: { eyes: 'star', mouth: 1.5, smile: 0.7, open: 0.8 },
	// "I'm dead"
	skull: { eyes: 'skull' },
	// Big shiny eyes, asking for mercy
	plead: {
		eyes: 'puppy',
		h: 3,
		slant: -0.8,
		brow: 1,
		browY: 0.25,
		mouth: 0.7,
		smile: -0.7,
		wave: 0.15,
		mouthY: 0.25,
		blush: 0.7
	},
	// Not angry, just done with it
	fedup: {
		h: 2.3,
		lid: 0.5,
		brow: 1,
		browY: 0.05,
		mouth: 1.3,
		smile: -0.05,
		skew: 0.1,
		bags: 1
	},
	eyeroll: { eyes: 'roll', brow: 1, browY: 0.2, mouth: 1, smile: -0.2, mouthX: 0.4 },
	laugh: { eyes: 'squeeze', mouth: 1.9, smile: 0.8, open: 0.85, mouthY: -0.15, joyTears: 1 },
	nervous: { eyes: 'joy', mouth: 1.6, smile: 0.7, open: 0.5, sweat: 1 },
	// A nervous breakdown: eyes of two sizes with twitching pupils, a grin coming apart
	meltdown: {
		eyes: 'manic',
		brow: 1,
		browY: 0.2,
		browR: 0.6,
		slant: -0.3,
		mouth: 2.1,
		smile: 0.4,
		wave: 0.45,
		bags: 1,
		sweat: 1
	},
	tired: {
		lid: 0.55,
		slant: -0.25,
		lookY: 0.25,
		brow: 1,
		browY: -0.6,
		mouth: 0.9,
		smile: -0.35,
		sweat: 0.8
	}
};

const GAGS: Record<'tape', Face> = {
	tape: { eyes: 'squeeze', brow: 1, slant: -0.4, browY: 0, sweat: 1 }
};

const PINK = '#fb7185';
const WATER = '#38bdf8';
const GOLD = '#fde047';
const EYE_X = 2.15; // from the middle of the screen
const EYE_Y = 2.85;

export interface BotFace {
	/** The picture to wrap around the screen */
	canvas: HTMLCanvasElement;
	setMood(e: Expression): void;
	setGag(g: Gag): void;
	setTalking(on: boolean): void;
	setColor(c: string): void;
	/** Where the eyes point, -1..1 both ways */
	look(x: number, y: number): void;
	/** Returns true when the picture has changed */
	tick(dt: number): boolean;
}

export function createFace(reducedMotion: boolean): BotFace {
	const canvas = document.createElement('canvas');
	canvas.width = SCREEN.w * LEDS * DOT;
	canvas.height = SCREEN.h * LEDS * DOT;
	const out = canvas.getContext('2d')!;
	// One pixel per LED: half-covered ones glow dimmer, which is what keeps the curves smooth
	const small = document.createElement('canvas');
	small.width = SCREEN.w * LEDS;
	small.height = SCREEN.h * LEDS;
	const ctx = small.getContext('2d', { willReadFrequently: true })!;
	ctx.scale(LEDS, LEDS);

	let mood: Expression = 'normal';
	let gag: Gag = 'none';
	let glow = '#ffffff';
	let talking = false;
	const pose: Pose = { ...REST };
	let eyes: [Eye, Eye] = ['open', 'open'];
	/** Special eyes grow into place, 0..1 */
	let pop = 1;
	let dirty = true;
	let time = 0;
	// Blinks: lids close and open again in `BLINK` seconds; now and then twice
	const BLINK = 0.17;
	let blinkIn = 2.5;
	let blink = 0;
	// Speech: the mouth goes to a new opening at each syllable
	let voice = 0;
	let voiceTo = 0;
	let syllable = 0;
	// Gaze: what the host asks for, plus a small wandering of its own
	const gaze = { x: 0, y: 0, toX: 0, toY: 0, wanderX: 0, wanderY: 0, next: 2 };

	const target = (): Face => (gag === 'tape' ? GAGS.tape : EXPRESSIONS[mood]);

	function line(width: number, colour = glow) {
		ctx.lineWidth = width;
		ctx.strokeStyle = colour;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
	}

	/** One eye; `s` is -1 for the one at the left, 1 for the one at the right */
	function drawEye(kind: Eye, s: number, lookX: number, lookY: number) {
		ctx.save();
		ctx.translate(SCREEN.w / 2 + s * EYE_X + lookX, EYE_Y + lookY);
		ctx.fillStyle = glow;
		ctx.beginPath();
		if (kind === 'open') {
			const { w, slant } = pose;
			// A blink flattens the whole eye, which gets a little wider
			const shut = blink > 0 ? Math.sin((blink / BLINK) * Math.PI) : 0;
			const h = Math.max(0.35, pose.h * (1 - shut));
			const wide = w * (1 + shut * 0.2);
			ctx.roundRect(-wide / 2, -h / 2, wide, h, Math.min(0.6, h / 2));
			ctx.fill();
			ctx.globalCompositeOperation = 'destination-out';
			// The lids cut it, slanting
			const lid = -h / 2 + (pose.lid + (s > 0 ? pose.lidR : 0)) * h * (1 - shut);
			const tilt = slant * 0.55 * (1 - shut);
			ctx.beginPath();
			ctx.moveTo(-1.5, -2);
			ctx.lineTo(1.5, -2);
			ctx.lineTo(1.5, lid - s * tilt * 1.5 - 0.02);
			ctx.lineTo(-1.5, lid + s * tilt * 1.5 - 0.02);
			ctx.fill();
		} else {
			const k = 0.35 + 0.65 * pop;
			ctx.scale(k, k);
			line(0.68);
			if (kind === 'joy') {
				ctx.moveTo(-0.95, 0.5);
				ctx.quadraticCurveTo(0, -1.5, 0.95, 0.5);
				ctx.stroke();
			} else if (kind === 'shut') {
				ctx.moveTo(-0.95, 0.1);
				ctx.quadraticCurveTo(0, 1.1, 0.95, 0.1);
				ctx.stroke();
			} else if (kind === 'squeeze') {
				ctx.moveTo(s * 0.8, -0.8);
				ctx.lineTo(s * -0.6, 0);
				ctx.lineTo(s * 0.8, 0.8);
				ctx.stroke();
			} else if (kind === 'heart') {
				// They beat
				const beat = 1 + Math.max(0, Math.sin(time * 7)) * 0.12;
				ctx.scale(beat, beat);
				ctx.fillStyle = PINK;
				ctx.moveTo(0, 1.35);
				ctx.bezierCurveTo(-2.3, -0.2, -1.2, -1.9, 0, -0.75);
				ctx.bezierCurveTo(1.2, -1.9, 2.3, -0.2, 0, 1.35);
				ctx.fill();
			} else if (kind === 'star') {
				ctx.rotate(Math.sin(time * 3) * 0.16);
				ctx.fillStyle = GOLD;
				for (let i = 0; i < 10; i++) {
					const a = (i * Math.PI) / 5 - Math.PI / 2;
					const r = i % 2 ? 0.68 : 1.55;
					ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
				}
				ctx.fill();
			} else if (kind === 'puppy') {
				// Wet and shining: two glints that tremble
				const shake = Math.sin(time * 9) * 0.07;
				ctx.arc(0, 0, 1.45, 0, Math.PI * 2);
				ctx.fill();
				ctx.globalCompositeOperation = 'destination-out';
				ctx.beginPath();
				ctx.arc(-0.45 + shake, -0.5, 0.55, 0, Math.PI * 2);
				ctx.arc(0.55 - shake, 0.6, 0.3, 0, Math.PI * 2);
				ctx.fill();
			} else if (kind === 'roll') {
				// A ring with the pupil pushed to the top, wandering a little along it
				line(0.3);
				ctx.arc(0, 0, 1.3, 0, Math.PI * 2);
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(Math.sin(time * 1.8) * 0.3, -0.55, 0.6, 0, Math.PI * 2);
				ctx.fill();
			} else if (kind === 'manic') {
				// Wide open, one wider than the other, the pinprick pupils never still
				const r = s < 0 ? 1.5 : 1.05;
				line(0.35);
				ctx.arc(0, 0, r, 0, Math.PI * 2);
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(Math.sin(time * 31 + s) * 0.3, Math.cos(time * 23 * s) * 0.25, 0.4, 0, Math.PI * 2);
				ctx.fill();
			} else if (kind === 'spiral') {
				line(0.45);
				ctx.rotate(time * 5 * s);
				for (let a = 0; a <= 11; a += 0.4)
					ctx.lineTo(Math.cos(a) * a * 0.125, Math.sin(a) * a * 0.125);
				ctx.stroke();
			}
		}
		ctx.restore();
	}

	function drawBrow(s: number, lookX: number, lookY: number) {
		if (pose.brow < 0.05) return;
		const high = pose.browY + (s > 0 ? pose.browR : 0);
		const y = EYE_Y - pose.h / 2 - 0.55 - high + lookY * 0.7;
		const tilt = pose.slant * 0.5;
		const x = SCREEN.w / 2 + s * EYE_X + lookX * 0.5;
		ctx.globalAlpha = pose.brow;
		line(0.55);
		ctx.beginPath();
		ctx.moveTo(x - s * 0.8, y + tilt);
		ctx.quadraticCurveTo(x, y - 0.25, x + s * 0.8, y - tilt);
		ctx.stroke();
		ctx.globalAlpha = 1;
	}

	function drawMouth() {
		const { mouth, smile, skew } = pose;
		const open = Math.max(pose.open * (talking ? 0.35 : 1), voice);
		const wave = pose.wave * Math.max(0, 1 - open * 1.5);
		// Talking, a mouth gets a little rounder as it opens
		const half = mouth * (1 - Math.min(0.25, voice * 0.25));
		const cx = SCREEN.w / 2 + pose.mouthX;
		const cy = 5.45 + pose.mouthY - (open * 0.35) / 2;
		const point = (u: number, drop: number): [number, number] => [
			cx + u * half,
			cy +
				smile * (0.5 - u * u) * 0.8 -
				skew * u +
				wave * Math.sin(u * Math.PI * 2.5 + (wave > 0.2 ? time * 6 : 0)) +
				drop * Math.sqrt(Math.max(0, 1 - u * u))
		];
		const path = new Path2D();
		for (let u = -1; u <= 1.001; u += 0.125) path.lineTo(...point(u, open > 0 ? -open * 0.15 : 0));
		if (open > 0.05) {
			for (let u = 1; u >= -1.001; u -= 0.125) path.lineTo(...point(u, open * 1.35));
			path.closePath();
			ctx.fillStyle = glow;
			ctx.fill(path);
			// A tongue at the bottom of a wide open mouth
			if (open > 0.45 && mouth > 1) {
				ctx.save();
				ctx.clip(path);
				ctx.fillStyle = PINK;
				ctx.beginPath();
				const [x, y] = point(0, open * 1.35);
				ctx.ellipse(x, y, half * 0.6, 0.65, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}
		}
		line(0.6);
		ctx.stroke(path);
	}

	function drop(x: number, y: number, size: number, alpha: number) {
		ctx.globalAlpha = alpha;
		ctx.fillStyle = WATER;
		ctx.beginPath();
		ctx.moveTo(x, y - size * 1.5);
		ctx.quadraticCurveTo(x + size * 1.2, y + size * 0.2, x + size * 0.7, y + size * 0.7);
		ctx.arc(x, y + size * 0.4, size * 0.8, 0.4, Math.PI - 0.4);
		ctx.quadraticCurveTo(x - size * 1.2, y + size * 0.2, x, y - size * 1.5);
		ctx.fill();
		ctx.globalAlpha = 1;
	}

	function drawExtras() {
		const mid = SCREEN.w / 2;
		if (pose.blush > 0.05)
			for (const s of [-1, 1]) {
				ctx.globalAlpha = pose.blush * 0.85;
				ctx.fillStyle = PINK;
				ctx.beginPath();
				ctx.ellipse(mid + s * 3.2, 4.75, 0.8, 0.45, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.globalAlpha = 1;
			}
		if (pose.tear > 0.05) {
			// It wells up under the eye, then rolls down the cheek
			const t = reducedMotion ? 0.5 : (time * 0.7) % 1;
			const fall = Math.max(0, t - 0.3) / 0.7;
			drop(mid - 2.9, 4.5 + fall * fall * 2, 0.7 * Math.min(1, t / 0.25), pose.tear * (1.2 - fall));
		}
		if (pose.bags > 0.05)
			for (const s of [-1, 1]) {
				ctx.globalAlpha = pose.bags * 0.55;
				line(0.35);
				ctx.beginPath();
				ctx.moveTo(mid + s * EYE_X - 0.95, EYE_Y + 1.15);
				ctx.quadraticCurveTo(mid + s * EYE_X, EYE_Y + 2.1, mid + s * EYE_X + 0.95, EYE_Y + 1.15);
				ctx.stroke();
				ctx.globalAlpha = 1;
			}
		if (pose.joyTears > 0.05) {
			const t = reducedMotion ? 0.3 : (time * 1.6) % 1;
			for (const s of [-1, 1])
				drop(mid + s * (3.3 + t * 0.6), 3.2 + t * 1.2, 0.55, pose.joyTears * (1 - t * 0.7));
		}
		if (pose.sweat > 0.05) {
			const t = reducedMotion ? 0.3 : (time * 0.35) % 1;
			drop(mid + 3.75, 1.2 + t * 1.3, 0.55, pose.sweat * Math.min(1, t * 6, (1 - t) * 4));
		}
		if (pose.snore > 0.05)
			for (let i = 0; i < 2; i++) {
				const t = reducedMotion ? 0.35 + i * 0.4 : (time * 0.4 + i * 0.5) % 1;
				const size = 0.3 + t * 0.4;
				const x = mid + 0.1 + t * 3.2;
				const y = 2.1 - t * 1.2;
				ctx.globalAlpha = pose.snore * Math.min(1, t * 5, (1 - t) * 4);
				line(0.36);
				ctx.beginPath();
				ctx.moveTo(x - size, y - size);
				ctx.lineTo(x + size, y - size);
				ctx.lineTo(x - size, y + size);
				ctx.lineTo(x + size, y + size);
				ctx.stroke();
				ctx.globalAlpha = 1;
			}
	}

	function drawSkull() {
		const mid = SCREEN.w / 2;
		ctx.save();
		ctx.translate(mid, 3.5);
		const k = 0.4 + 0.6 * pop;
		ctx.scale(k, k);
		ctx.fillStyle = glow;
		ctx.beginPath();
		ctx.roundRect(-3.2, -3.4, 6.4, 5, 2.4);
		ctx.roundRect(-2, 0.6, 4, 2.6, 0.6);
		ctx.fill();
		ctx.globalCompositeOperation = 'destination-out';
		ctx.beginPath();
		// Sockets and nose
		ctx.ellipse(-1.45, -0.7, 1.05, 1.15, 0, 0, Math.PI * 2);
		ctx.ellipse(1.45, -0.7, 1.05, 1.15, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(0, 0.45);
		ctx.lineTo(0.55, 1.35);
		ctx.lineTo(-0.55, 1.35);
		ctx.fill();
		// The gaps between the teeth
		for (const x of [-0.9, 0, 0.9]) ctx.fillRect(x - 0.17, 2.05, 0.34, 1.2);
		ctx.restore();
	}

	/** Muted: a loudspeaker and a cross */
	function drawSpeaker() {
		ctx.fillStyle = glow;
		ctx.beginPath();
		ctx.moveTo(1.2, 2.6);
		ctx.lineTo(2.3, 2.6);
		ctx.lineTo(4.2, 1.1);
		ctx.lineTo(4.2, 5.9);
		ctx.lineTo(2.3, 4.4);
		ctx.lineTo(1.2, 4.4);
		ctx.fill();
		line(0.75, PINK);
		ctx.beginPath();
		ctx.moveTo(5.5, 2.5);
		ctx.lineTo(7.5, 4.5);
		ctx.moveTo(7.5, 2.5);
		ctx.lineTo(5.5, 4.5);
		ctx.stroke();
	}

	function draw() {
		ctx.clearRect(0, 0, SCREEN.w, SCREEN.h);
		if (gag === 'speaker') drawSpeaker();
		else if (gag !== 'off' && eyes[0] === 'skull') drawSkull();
		else if (gag !== 'off') {
			const x = Math.max(-0.7, Math.min(0.7, pose.lookX + gaze.x));
			const y = Math.max(-0.45, Math.min(0.45, pose.lookY + gaze.y));
			// Eyes that are a picture stay put, the open ones follow
			for (const [i, s] of [-1, 1].entries()) {
				const follows = eyes[i] === 'open' ? 1 : 0.35;
				drawEye(eyes[i], s, x * follows, y * follows);
				drawBrow(s, x, y);
			}
			if (gag !== 'tape') drawMouth();
			drawExtras();
		}
		out.clearRect(0, 0, canvas.width, canvas.height);
		out.imageSmoothingEnabled = false;
		out.drawImage(small, 0, 0, canvas.width, canvas.height);
	}

	function retarget() {
		const f = target();
		const next: [Eye, Eye] = [f.eyes ?? 'open', f.eyeR ?? f.eyes ?? 'open'];
		if (next.join() !== eyes.join()) {
			eyes = next;
			pop = reducedMotion ? 1 : 0;
		}
		if (reducedMotion) Object.assign(pose, REST, f);
		dirty = true;
	}

	function tickBlink(dt: number) {
		if (blink > 0) {
			blink = Math.max(0, blink - dt);
			dirty = true;
			return;
		}
		blinkIn -= dt;
		if (blinkIn > 0) return;
		if (eyes[0] === 'open' && eyes[1] === 'open') blink = BLINK;
		blinkIn = Math.random() < 0.2 ? 0.28 : 2.2 + Math.random() * 3;
	}

	function tickGaze(dt: number) {
		gaze.next -= dt;
		if (gaze.next <= 0) {
			// Mostly it looks where it is told, at times it glances around
			const away = Math.random() < 0.45;
			gaze.wanderX = away ? (Math.random() - 0.5) * 0.7 : 0;
			gaze.wanderY = away ? (Math.random() - 0.5) * 0.35 : 0;
			gaze.next = away ? 0.4 + Math.random() * 0.7 : 1.5 + Math.random() * 2.5;
		}
		const dx = gaze.toX + gaze.wanderX - gaze.x;
		const dy = gaze.toY + gaze.wanderY - gaze.y;
		if (Math.abs(dx) + Math.abs(dy) < 0.01) return;
		// Eyes dart, they get there well before the head
		const k = 1 - Math.exp(-dt * 22);
		gaze.x += dx * k;
		gaze.y += dy * k;
		dirty = true;
	}

	function tickVoice(dt: number) {
		if (talking) {
			syllable -= dt;
			if (syllable <= 0) {
				voiceTo = voiceTo > 0.3 ? Math.random() * 0.15 : 0.45 + Math.random() * 0.55;
				syllable = 0.08 + Math.random() * 0.08;
			}
		} else voiceTo = 0;
		if (Math.abs(voiceTo - voice) < 0.01) return;
		voice += (voiceTo - voice) * (1 - Math.exp(-dt * 26));
		dirty = true;
	}

	return {
		canvas,
		setMood(e) {
			if (e === mood) return;
			mood = e;
			retarget();
		},
		setGag(g) {
			if (g === gag) return;
			gag = g;
			retarget();
		},
		setTalking(on) {
			talking = on;
			dirty = true;
		},
		setColor(c) {
			glow = c;
			dirty = true;
		},
		look(x, y) {
			gaze.toX = x * 0.55;
			gaze.toY = y * 0.35;
		},
		tick(dt) {
			time += dt;
			if (gag !== 'off' && gag !== 'speaker') {
				tickVoice(dt);
				if (!reducedMotion) {
					const to = { ...REST, ...target() };
					const k = 1 - Math.exp(-dt * 13);
					for (const key of Object.keys(REST) as (keyof Pose)[]) {
						const d = to[key] - pose[key];
						if (Math.abs(d) < 0.004) continue;
						pose[key] += d * k;
						dirty = true;
					}
					if (pop < 1) {
						pop = Math.min(1, pop + dt * 6);
						dirty = true;
					}
					tickBlink(dt);
					tickGaze(dt);
					// These never stand still
					if (
						['heart', 'star', 'spiral', 'puppy', 'roll', 'manic'].includes(eyes[0]) ||
						pose.wave > 0.2 ||
						pose.tear + pose.sweat + pose.snore + pose.joyTears > 0.05
					)
						dirty = true;
				}
			}
			if (!dirty) return false;
			dirty = false;
			draw();
			return true;
		}
	};
}
