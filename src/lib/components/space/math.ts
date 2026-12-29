import type { View } from './engine';

export type V3 = [number, number, number];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
export const cross = (a: V3, b: V3): V3 => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0]
];
const unit = (a: V3): V3 => scale(a, 1 / (Math.hypot(...a) || 1));

/** Camera position and axes for a view */
export function basis(v: View) {
	const away: V3 = [
		Math.cos(v.el) * Math.cos(v.az),
		Math.cos(v.el) * Math.sin(v.az),
		Math.sin(v.el)
	];
	const pos = add(v.target, scale(away, v.dist));
	const fwd = scale(away, -1);
	const r0 = unit(cross(fwd, [0, 0, 1]));
	const u0 = cross(r0, fwd);
	const c = Math.cos(v.roll);
	const s = Math.sin(v.roll);
	return {
		pos,
		fwd,
		right: add(scale(r0, c), scale(u0, s)),
		up: add(scale(u0, c), scale(r0, -s))
	};
}

/** Between two views; the distance goes by ratio, so near and far feel the same */
export function between(a: View, b: View, t: number): View {
	return {
		target: [0, 1, 2].map((i) => lerp(a.target[i]!, b.target[i]!, t)) as V3,
		dist: a.dist * Math.pow(b.dist / a.dist, t),
		az: lerp(a.az, b.az, t),
		el: lerp(a.el, b.el, t),
		roll: lerp(a.roll, b.roll, t),
		center: [lerp(a.center[0], b.center[0], t), lerp(a.center[1], b.center[1], t)]
	};
}

const FALLBACK =
	'#fff #f5f0ff #ede4ff #ddd0ff #c4b5fd #a78bfa #8b5cf6 #7c3aed #7e5cdb #8a7ace #9d9ad4 #b8b8e0'.split(
		' '
	);

/** The theme's galaxy colours (season, night, terminal palettes), in linear light */
export function readPalette() {
	const probe = document.createElement('span');
	probe.style.display = 'none';
	document.body.appendChild(probe);
	const style = getComputedStyle(document.body);
	const rgb = (value: string, fallback: string) => {
		probe.style.color = '';
		probe.style.color = value.trim() || fallback;
		const m = getComputedStyle(probe).color.match(/[\d.]+/g)!;
		return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
	};
	const colors = FALLBACK.map((f, i) => [
		...rgb(style.getPropertyValue(`--galaxy-c${i + 1}`), f).map((x) => x ** 2.2),
		1
	]);
	const display = [...rgb(style.getPropertyValue('--bg-dark'), '#07090f'), 1];
	probe.remove();
	return { colors, display };
}

/** `gaps` between screen refreshes (ms, sorted): a screen over 90 Hz that is mostly missed */
export const tooFast = (gaps: number[]) =>
	gaps[Math.floor(gaps.length * 0.1)]! < 10 && gaps[gaps.length >> 1]! > 11;
