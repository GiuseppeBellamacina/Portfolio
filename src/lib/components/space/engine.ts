// One fixed canvas for the whole page: stars -> gas -> suns, planets, black hole -> bloom -> screen.
// scene.ts says, frame by frame, where the camera is and what is around it.
// It draws with vgpu (WebGPU); without it, gl/ answers the same calls with WebGL2.
import type { Draw, Effect, Frame, Gpu, Surface, Target } from 'vgpu';
import bloomWgsl from './bloom.wgsl';
import bodiesWgsl from './bodies.wgsl';
import gasWgsl from './gas.wgsl';
import glowWgsl from './glow.wgsl';
import * as wgpuHole from './hole/hole';
import starsWgsl from './stars.wgsl';
import { add, basis, dot, readPalette, scale, sub, tooFast, type V3 } from './math';

export const KIND = {
	field: 0,
	galaxy: 1,
	nebula: 2,
	belt: 3,
	clusters: 4
};

export interface View {
	target: V3;
	/** Distance from the target; interpolated as a ratio, so a zoom feels even */
	dist: number;
	/** Where the camera stands around the target, radians */
	az: number;
	el: number;
	roll: number;
	/** Where the target sits on screen, -1..1 */
	center: [number, number];
}
export interface Layer {
	kind: number;
	count: number;
	gain: number;
	at?: V3;
	size?: number;
	/** How big the place is in the world (1: as designed) */
	scale?: number;
	/** What its orbits turn around, any length (straight up if missing) */
	axis?: V3;
}
export interface Body {
	/** 1 sun, 2 banded planet, 3 world, 4 black hole */
	kind: 1 | 2 | 3 | 4;
	at: V3;
	radius: number;
	tone: number;
	seed?: number;
	weight?: number;
	axis?: V3;
	ring?: number;
	/** World position of the light */
	sun?: V3;
}
export interface Scene {
	view: View;
	/** Distance at which stars have their designed size; the view's own if missing */
	focus?: number;
	layers: Layer[];
	galaxy?: number;
	nebula?: { at: V3; radius: number; weight: number };
	bodies?: Body[];
	/** Overall light: lower behind long text */
	dim?: number;
	/** Highlighted cluster, or -1 */
	sel?: number;
	/** The black hole takes a moment to build: true from the section before the one that shows it */
	hole?: boolean;
}
export interface SpaceOptions {
	canvas: HTMLCanvasElement;
	light: boolean;
	still: boolean;
	scene: () => Scene;
	/** Draw with WebGL2 even where there is WebGPU */
	gl?: boolean;
	onFail: () => void;
}

const FOCAL = 2.414;
const QUALITY = [
	{ stars: 1, steps: 22 },
	{ stars: 0.5, steps: 14 },
	{ stars: 0.25, steps: 9 },
	// Half the pixels each way: the stars blur, so only when the frames are really late
	{ stars: 0.25, steps: 9, coarse: true }
];
const SLOW_MS = 26;
/** Above the 33 ms of a phone that holds the page at 30 frames to save its battery */
const LATE_MS = 40;
/** At the lowest quality: no graphics card behind it, a still sky is better */
const HOPELESS_MS = 90;
const CLEAR: readonly [number, number, number, number] = [0, 0, 0, 1];
const PULSE_SPEED = 2.4;
const pad = (rows: number[][], n: number) =>
	Array.from({ length: n }, (_, i) => rows[i] ?? [0, 0, 0, 0]);

type Vgpu = typeof import('vgpu');
/** What draws the sky: the library, its shaders and its way to make the black hole */
interface Backend {
	vgpu: Vgpu;
	gpu: Gpu;
	shaders: Record<'stars' | 'gas' | 'bodies' | 'bloom' | 'glow', typeof starsWgsl>;
	createHole: typeof wgpuHole.createHole;
	compiled?: () => Promise<void>;
}

async function webgpu(): Promise<Backend> {
	const vgpu = await import('vgpu');
	return {
		vgpu,
		gpu: await vgpu.init(),
		shaders: {
			stars: starsWgsl,
			gas: gasWgsl,
			bodies: bodiesWgsl,
			bloom: bloomWgsl,
			glow: glowWgsl
		},
		createHole: wgpuHole.createHole
	};
}

async function webgl(canvas: HTMLCanvasElement): Promise<Backend> {
	const [gl, shaders] = await Promise.all([import('./gl/gl'), import('./gl/shaders')]);
	const g = gl.init(canvas);
	// It has only the calls made here, with the same shape
	return {
		vgpu: gl,
		gpu: g,
		shaders,
		createHole: gl.createHole,
		compiled: () => gl.compiled(g)
	} as unknown as Backend;
}

export function createSpace({ canvas, light, still, scene, gl, onFail }: SpaceOptions) {
	let disposed = false;
	let quality = light ? 1 : 0;
	let gpu: Gpu | undefined;
	let raf = 0;
	let time = 0;
	let last = 0;
	/** The last screen refresh, drawn or not */
	let seen = 0;
	let behind = 0;
	let prevPos: V3 | null = null;
	let mouse: [number, number] | null = null;
	let hover = 0;
	let mouseWorld: [number, number] = [99, 99];
	let pulse: { at: V3 | null; r: number } | null = null;
	const gaps: number[] = [];
	// `capped`: held to 60 fps, the screen being faster than this device can draw the sky
	const stats = { ms: 0, quality, capped: false };
	let cleanup = () => {};

	const onMove = (e: PointerEvent) => {
		if (e.pointerType === 'mouse')
			mouse = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
	};

	async function start() {
		const backend = await (gl ? webgl(canvas) : webgpu().catch(() => webgl(canvas)));
		const { vgpu, gpu: g, shaders } = backend;
		if (disposed) return g.dispose();
		gpu = g;
		// Stars are a pixel or two wide: on a phone they need its real pixels, the soft gas and bloom don't
		const fine = light ? Math.min(Math.max(devicePixelRatio, 1), 2) : 1;
		const surface: Surface = vgpu.surface(g, canvas, { dpr: light ? fine : [1, 1.5] });
		const sampler = vgpu.sampler(g, { minFilter: 'linear', magFilter: 'linear' });
		const draws: Draw[] = Array.from({ length: 6 }, (_, i) =>
			vgpu.draw(g, {
				shader: shaders.stars,
				vertices: 6,
				instances: 1000,
				blend: 'additive',
				label: `space-stars-${i}`
			})
		);
		const gas: Effect = vgpu.effect(g, shaders.gas, { label: 'space-gas' });
		const bodies: Effect = vgpu.effect(g, shaders.bodies, { label: 'space-bodies' });
		const glow: Effect = vgpu.effect(g, shaders.glow, { label: 'space-glow' });

		type Targets = {
			stars: Target;
			gas: Target;
			scene: Target;
			levels: { a: Target; b: Target }[];
		};
		const makeTargets = (): Targets => {
			const [w, h] = surface.size;
			const make = (div: number) =>
				vgpu.target(g, {
					size: [Math.max(1, Math.floor(w / div)), Math.max(1, Math.floor(h / div))],
					colors: [{ format: 'rgba16float' }]
				});
			const full = QUALITY[quality]!.coarse ? 2 : 1;
			return {
				stars: make(full),
				gas: make(2 * fine),
				scene: make(full),
				levels: [2, 4, 8].map((d) => ({ a: make(d * fine), b: make(d * fine) }))
			};
		};
		let t = makeTargets();
		function remake() {
			const old = t;
			t = makeTargets();
			bind();
			for (const x of all(old)) (x as { destroy?: () => void }).destroy?.();
		}
		const noHole = vgpu.target(g, { size: [1, 1], colors: [{ format: 'rgba16float' }] });
		let hole: Awaited<ReturnType<typeof wgpuHole.createHole>> | undefined;
		let holeAsked = false;
		let holeSeen = false;
		async function buildHole() {
			holeAsked = true;
			// shortcut: its size is chosen once, rebuild it if a device slows down only later
			const made = await backend.createHole(vgpu, g, [1, 0.7, 0.45, 0.45][quality]!);
			if (disposed) return;
			hole = made;
			bind();
		}
		const all = (x: Targets) => [x.stars, x.gas, x.scene, ...x.levels.flatMap((l) => [l.a, l.b])];
		const color = (x: Target) => x.colors[0]!;
		const L = () => t.levels;
		const steps: { fx: Effect; src: () => Target; dst: () => Target }[] = [0, 1, 2].flatMap((i) => [
			{ fx: bloom(), src: () => (i === 0 ? t.scene : L()[i - 1]!.a), dst: () => L()[i]!.a },
			{ fx: bloom(), src: () => L()[i]!.a, dst: () => L()[i]!.b },
			{ fx: bloom(), src: () => L()[i]!.b, dst: () => L()[i]!.a }
		]);
		function bloom() {
			return vgpu.effect(g, shaders.bloom, { label: 'space-bloom' });
		}

		let display: number[] = [0, 0, 0, 1];
		function paint() {
			const p = readPalette();
			const pal = { c: p.colors, space: [0, 0, 0, 1] };
			display = p.display;
			for (const d of draws) d.set({ pal });
			gas.set({ pal });
			bodies.set({ pal });
			glow.set({ glow: { params: [0.8, 0, 0, 0], space: display } });
		}
		function bind() {
			bodies.set({
				stars: color(t.stars),
				clouds: color(t.gas),
				linearSampler: sampler,
				holePicture: color(hole?.picture ?? noHole)
			});
			const radius = 1.5 * (Math.min(Math.max(devicePixelRatio, 1), 2) / 2);
			steps.forEach((s, i) => {
				const blur = i % 3 !== 0;
				s.fx.set({
					source: color(s.src()),
					linearSampler: sampler,
					bloom: {
						// Going down, its four taps cover one pixel of the smaller picture
						sourceSize: blur ? s.src().size : s.dst().size.map((x) => x * 2),
						direction: blur ? (i % 3 === 1 ? [1, 0] : [0, 1]) : [0, 0],
						params: [i === 0 ? 0.8 : -1, 0.5, radius, blur ? 1 : 0]
					}
				});
			});
			glow.set({
				scene: color(t.scene),
				bloomNear: color(L()[0]!.a),
				bloomMedium: color(L()[1]!.a),
				bloomFar: color(L()[2]!.a),
				linearSampler: sampler
			});
		}
		paint();
		bind();
		await backend.compiled?.();
		if (disposed) return;

		let active: { draw: Draw; count: number }[] = [];
		function update(dt: number) {
			const s = scene();
			if (s.hole && !holeAsked) buildHole().catch(fail);
			holeSeen = !!hole && !!s.bodies?.some((x) => x.kind === 4);
			const v = s.view;
			const b = basis(v);
			const [w, h] = t.stars.size;
			const vel = prevPos && dt > 0 && !still ? scale(sub(b.pos, prevPos), 0.022 / dt) : [0, 0, 0];
			prevPos = b.pos;

			// The cursor's place on the galaxy's plane
			hover += ((mouse && !light && (s.galaxy ?? 0) > 0.6 ? 1 : 0) - hover) * Math.min(1, dt * 3);
			if (mouse && hover > 0.01) {
				const sx = (mouse[0] - v.center[0]) * (w / h);
				const sy = mouse[1] - v.center[1];
				const d = add(add(scale(b.right, sx), scale(b.up, sy)), scale(b.fwd, FOCAL));
				const k = -b.pos[2] / d[2];
				if (k > 0) {
					const hit = [b.pos[0] + d[0] * k, b.pos[1] + d[1] * k];
					const e = hover < 0.05 ? 1 : 1 - Math.exp(-dt / 0.1);
					mouseWorld = [
						mouseWorld[0] + (hit[0]! - mouseWorld[0]) * e,
						mouseWorld[1] + (hit[1]! - mouseWorld[1]) * e
					];
				}
			}
			const cam = {
				pos: b.pos,
				focal: FOCAL,
				right: b.right,
				time,
				up: b.up,
				dist: s.focus ?? v.dist,
				fwd: b.fwd,
				spin: time * 0.05,
				vel,
				hover,
				res: [w, h],
				center: v.center,
				mouse: mouseWorld,
				wide: light ? 1.4 : 1,
				core: light ? 0.3 : 0.55
			};
			if (pulse) {
				pulse.at ??= v.target;
				pulse.r += dt * PULSE_SPEED;
				if (pulse.r > 9) pulse = null;
			}
			const wave = pulse ? [...pulse.at!, pulse.r] : [0, 0, 0, -1];

			const q = QUALITY[quality]!;
			// Finer pixels make smaller stars: they get back part of the light, and a little width
			const pixels = q.coarse ? fine / 2 : fine;
			const bright = Math.max(pixels, 1) ** 0.8;
			const wide = Math.max(pixels, 1) ** 0.25;
			active = s.layers
				.filter((l) => l.gain > 0.003)
				.slice(0, draws.length)
				.map((l, i) => {
					const count = Math.round(l.count * q.stars * (light ? 0.5 : 1));
					draws[i]!.set({
						cam,
						lay: {
							off: l.at ?? [0, 0, 0],
							kind: l.kind,
							gain: l.gain * bright * 0.22 * Math.pow(l.count / Math.max(count, 1), 0.6),
							sel: s.sel ?? -1,
							size: (l.size ?? 1) * wide,
							pulse: wave,
							scale: [l.scale ?? 1, ...(l.axis ?? [0, 0, 1])]
						}
					});
					return { draw: draws[i]!, count };
				});

			const n = s.nebula;
			gas.set({
				cam,
				gas: {
					neb: n ? [...n.at, n.radius] : [0, 0, 0, 1],
					w: [s.galaxy ?? 0, n?.weight ?? 0, q.steps, 0]
				}
			});

			const view = (p: V3): V3 => {
				const r = sub(p, b.pos);
				return [dot(r, b.right), dot(r, b.up), dot(r, b.fwd)];
			};
			const turn = (p: V3): V3 => [dot(p, b.right), dot(p, b.up), dot(p, b.fwd)];
			const unit = (p: V3): V3 => scale(p, 1 / (Math.hypot(...p) || 1));
			const list = [...(s.bodies ?? [])]
				.map((x) => ({ x, c: view(x.at) }))
				.sort((m, o) => o.c[2] - m.c[2])
				.slice(0, 7);
			bodies.set({
				cam,
				bodies: {
					ball: pad(
						list.map(({ x, c }) => [...c, x.radius]),
						7
					).map((r) => (r[3] ? r : [0, 0, -1, 1])),
					look: pad(
						list.map(({ x }) => [x.kind, x.tone, x.seed ?? 0, x.weight ?? 1]),
						7
					),
					axis: pad(
						list.map(({ x }) => [...turn(unit(x.axis ?? [0.2, 0.1, 1])), x.ring ?? 0]),
						7
					),
					sun: pad(
						list.map(({ x }) => [...turn(unit(x.sun ? sub(x.sun, x.at) : [1, -1, 0.6])), 0]),
						7
					),
					dim: [s.dim ?? 1, 0, 0, 0]
				}
			});
		}

		const render = (frame: Frame) => {
			if (holeSeen) hole!.draw(frame, time);
			frame.pass({ target: t.stars, clear: CLEAR }, (p) => {
				for (const a of active) p.draw(a.draw, { instances: a.count });
			});
			frame.pass({ target: t.gas, clear: CLEAR }, (p) => p.draw(gas));
			frame.pass({ target: t.scene, clear: CLEAR }, (p) => p.draw(bodies));
			for (const s of steps) frame.pass({ target: s.dst(), clear: CLEAR }, (p) => p.draw(s.fx));
			frame.pass({ target: surface, clear: CLEAR }, (p) => p.draw(glow));
		};

		// Steps down when frames come too slowly, like the galaxy does today
		function watch(gap: number) {
			if (gap > 400) return;
			gaps.push(gap);
			if (gaps.length < 90 && gaps.reduce((a, b2) => a + b2) < 2500) return;
			const sorted = gaps.sort((a, b2) => a - b2);
			stats.ms = sorted[gaps.length >> 1]!;
			// Twice in a row, so that the page loading does not decide for the whole visit
			behind = !stats.capped && tooFast(sorted) ? behind + 1 : 0;
			if (behind === 2) stats.capped = true;
			gaps.length = 0;
			if (stats.ms > (quality < 2 ? SLOW_MS : LATE_MS) && quality < QUALITY.length - 1) {
				stats.quality = ++quality;
				if (QUALITY[quality]!.coarse) remake();
			} else if (stats.ms > HOPELESS_MS) fail(new Error('Too slow'));
		}

		const tick = (now: number) => {
			if (disposed) return;
			raf = requestAnimationFrame(tick);
			if (document.hidden) {
				last = seen = 0;
				return;
			}
			if (seen) watch(now - seen);
			seen = now;
			// (14 ms: every other refresh at 120 Hz, and never one skipped at 60)
			if (stats.capped && now - last < 14) return;
			const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
			last = now;
			if (!still) time += dt;
			try {
				update(dt);
				vgpu.frame(g, render);
			} catch (error) {
				fail(error);
			}
		};

		let resizing = 0;
		const ro = new ResizeObserver(() => {
			cancelAnimationFrame(resizing);
			resizing = requestAnimationFrame(() => {
				if (!disposed) remake();
			});
		});
		ro.observe(canvas);
		const mo = new MutationObserver(paint);
		mo.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
		addEventListener('pointermove', onMove, { passive: true });
		cleanup = () => {
			ro.disconnect();
			mo.disconnect();
			removeEventListener('pointermove', onMove);
		};
		raf = requestAnimationFrame(tick);
	}

	function dispose() {
		if (disposed) return;
		disposed = true;
		cancelAnimationFrame(raf);
		cleanup();
		gpu?.dispose();
	}

	function fail(error: unknown) {
		if (disposed) return;
		console.warn('Sky stopped:', error);
		dispose();
		onFail();
	}
	const ready = start().catch(fail);

	return {
		ready,
		dispose,
		stats,
		/** A wave of light from the centre of the scene */
		pulse() {
			if (!still) pulse = { at: null, r: 0 };
		}
	};
}
