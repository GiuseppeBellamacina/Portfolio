// The black hole at the end of the trip. Light paths are traced once, looking straight at it, into
// textures; each frame only shades its disc. The sky then draws the picture where the hole is, so
// flying there makes it grow, and its colours come from the theme (see bodies.wgsl).
import type { Frame, Gpu, Target } from 'vgpu';
import bakeWgsl from './bake.wgsl';
import { createNoiseVolume, NOISE_VOLUME_SIZE, noiseVolumeSampler } from './noise-volume.mjs';
import refineWgsl from './refine.wgsl';
import shadeWgsl from './shade.wgsl';

/** Everything is in radii of the hole */
const DISK_OUTER = 9;
/** The picture is taken from here; `bodies.wgsl` uses the same three numbers */
const CAMERA = { distance: 13.5, pitch: 0.16, focal: 2.14 };
const SIZE = [2880, 1440] as const;
const CLEAR: readonly [number, number, number, number] = [0, 0, 0, 0];
const DISK = {
	brightness: 0.75,
	speed: 0.75,
	stretch: 5.75,
	detail: 3.44,
	turbulence: 4.46,
	density: 1.38,
	doppler: 1.21,
	cloudScale: 20,
	cloudSpeed: 0.3,
	cloudStrength: 0.2,
	spare0: 0.43,
	spare1: -0.25,
	spare2: -0.67,
	spare3: 0.69
};

/** `share`: of the full size, smaller on phones and slow devices */
export async function createHole(vgpu: typeof import('vgpu'), gpu: Gpu, share: number) {
	const size: [number, number] = [Math.round(SIZE[0] * share), Math.round(SIZE[1] * share)];
	const target = (...formats: GPUTextureFormat[]): Target =>
		vgpu.target(gpu, { size, colors: formats.map((format) => ({ format })) });
	const paths = target('rg32float', 'rg32float', 'rgba16float', 'rgba16float');
	const edges = target('rg8unorm', 'rgba16float');
	const picture = target('rgba16float');

	const bake = vgpu.effect(gpu, bakeWgsl, { label: 'hole-bake' });
	const refine = vgpu.effect(gpu, refineWgsl, { label: 'hole-refine' });
	const shade = vgpu.effect(gpu, shadeWgsl, { label: 'hole-shade' });
	const geometry = {
		resolution: size,
		yaw: 0,
		pitch: CAMERA.pitch,
		orbitRadius: CAMERA.distance,
		diskOuter: DISK_OUTER,
		fov: CAMERA.focal,
		centerX: 0,
		centerY: 0,
		roll: 0
	};
	const [hit1, hit2, sky, view] = paths.colors;
	bake.set({ bake: geometry });
	refine.set({ refine: geometry, gHit1: hit1, gSky: sky });
	shade.set({
		gHit1: hit1,
		gHit2: hit2,
		gSky: sky,
		gView: view,
		gAa: edges.colors[0],
		gAaGeom: edges.colors[1],
		noiseVolume: createNoiseVolume(gpu, NOISE_VOLUME_SIZE),
		noiseSampler: noiseVolumeSampler(vgpu, gpu),
		disk: DISK
	});
	await Promise.all([bake.compile(paths), refine.compile(edges), shade.compile(picture)]);

	let baked = false;
	return {
		picture,
		draw(frame: Frame, time: number) {
			if (!baked) {
				frame.pass({ target: paths, clear: CLEAR }, (p) => p.draw(bake));
				frame.pass({ target: edges, clear: CLEAR }, (p) => p.draw(refine));
				baked = true;
			}
			shade.set({ shade: { time, diskOuter: DISK_OUTER } });
			frame.pass({ target: picture, clear: CLEAR }, (p) => p.draw(shade));
		}
	};
}
