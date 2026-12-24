<script lang="ts" module>
	import type { Scene } from './engine';
	import type { Leg } from './journey';

	export interface SkyState {
		leg: Leg;
		time: number;
		dt: number;
		/** Centre of the hero's photo on screen, -1..1 */
		hero: [number, number];
		light: boolean;
		/** Selected skill category, or -1 */
		sel: number;
	}
	export type SceneOf = (s: SkyState) => Scene;
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { skillCategories } from '$lib/components/skills/skillsData';
	import { createSpace } from './engine';
	import { createJourney } from './journey';

	let { scene, onleg }: { scene: SceneOf; onleg?: (leg: Leg, dt: number) => void } = $props();
	let canvas: HTMLCanvasElement;
	let failed = $state(false);
	let space: ReturnType<typeof createSpace> | undefined;

	export function pulse() {
		space?.pulse();
	}

	onMount(() => {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const light = matchMedia('(pointer: coarse)').matches || innerWidth < 768;
		const journey = createJourney(still);
		let sel = -1;
		const onCategory = (e: Event) =>
			(sel = skillCategories.findIndex((c) => c.key === (e as CustomEvent).detail));
		addEventListener('skills-category', onCategory);
		const wave = () => space?.pulse();
		addEventListener('sky-pulse', wave);

		const photo = document.querySelector('.hero-photo');
		const heroCentre = (): [number, number] => {
			const r = photo?.getBoundingClientRect();
			if (!r) return [0, 0];
			return [
				((r.left + r.width / 2) / innerWidth) * 2 - 1,
				1 - ((r.top + r.height / 2) / innerHeight) * 2
			];
		};
		space = createSpace({
			canvas,
			light,
			still,
			scene: (time, dt) => {
				const leg = journey.step(dt);
				onleg?.(leg, dt);
				return scene({ leg, time, dt, hero: heroCentre(), light, sel });
			},
			onFail: () => (failed = true)
		});
		(window as unknown as { __space: unknown }).__space = space;
		return () => {
			space?.dispose();
			journey.dispose();
			removeEventListener('skills-category', onCategory);
			removeEventListener('sky-pulse', wave);
		};
	});
</script>

<div class="sky" class:failed aria-hidden="true"><canvas bind:this={canvas}></canvas></div>

<style>
	.sky {
		position: fixed;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		background: var(--bg-dark);
	}
	canvas {
		width: 100%;
		height: 100%;
		display: block;
	}
	/* Without WebGPU: a still sky */
	.failed canvas {
		display: none;
	}
	.failed {
		background:
			radial-gradient(1.5px 1.5px at 20% 30%, #fff, transparent),
			radial-gradient(1px 1px at 70% 20%, #fff, transparent),
			radial-gradient(1px 1px at 40% 80%, #fff, transparent),
			radial-gradient(1.5px 1.5px at 85% 65%, #fff, transparent),
			radial-gradient(ellipse 60% 40% at 50% 30%, rgba(var(--primary-rgb), 0.25), transparent),
			var(--bg-dark);
		background-size:
			340px 340px,
			260px 260px,
			310px 310px,
			420px 420px,
			auto,
			auto;
	}
</style>
