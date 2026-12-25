<script lang="ts">
	// The sky behind the whole page. Where it cannot be drawn, a still sky.
	import { onMount, tick as rendered } from 'svelte';
	import { dev } from '$app/environment';
	import { bootTask } from '$lib/boot';
	import { reducedMotion } from '$lib/site';
	import { skillCategories } from '$lib/components/skills/skillsData';
	import { createSpace } from './engine';
	import { createJourney, type Leg } from './journey';
	import { scene } from './scene';

	let { onleg }: { onleg?: (leg: Leg) => void } = $props();
	let canvas: HTMLCanvasElement = $state()!;
	/** WebGPU (or WebGL2 where there is none), WebGL2 after a failure, then a still sky */
	let attempt = $state(0);
	const failed = $derived(attempt > 1);

	onMount(() => {
		const still = reducedMotion();
		const light = matchMedia('(pointer: coarse)').matches || innerWidth < 768;
		const journey = createJourney(still);
		let sel = -1;
		let gone = false;
		const onCategory = (e: Event) =>
			(sel = skillCategories.findIndex((c) => c.key === (e as CustomEvent).detail));
		addEventListener('skills-category', onCategory);

		const home = document.getElementById('home')!;
		const photo = home.querySelector('.hero-photo')!;
		const heroCentre = (): [number, number] => {
			const r = photo.getBoundingClientRect();
			return [
				((r.left + r.width / 2) / innerWidth) * 2 - 1,
				1 - ((r.top + r.height / 2) / innerHeight) * 2
			];
		};

		const start = () =>
			createSpace({
				canvas,
				light,
				still,
				gl: attempt > 0,
				scene: () => scene({ leg: journey.now, hero: heroCentre(), light, sel }),
				async onFail() {
					attempt++;
					// A canvas belongs to the first API that draws on it: the second one needs its own
					await rendered();
					if (!failed && !gone) space = start();
				}
			});
		let space = start();
		// The page opens on a sky that is already there
		bootTask(space.ready, 1600);
		const wave = () => space.pulse();
		addEventListener('sky-pulse', wave);

		// The trip goes on without the canvas too: the terminal opens by it
		let raf = 0;
		let last = 0;
		const tick = (now: number) => {
			raf = requestAnimationFrame(tick);
			onleg?.(journey.step(last ? Math.min((now - last) / 1000, 0.1) : 0));
			last = now;
		};
		raf = requestAnimationFrame(tick);
		if (dev) (window as unknown as { __space: unknown }).__space = () => space;

		return () => {
			gone = true;
			cancelAnimationFrame(raf);
			space.dispose();
			journey.dispose();
			removeEventListener('skills-category', onCategory);
			removeEventListener('sky-pulse', wave);
		};
	});
</script>

<div class="sky" class:failed aria-hidden="true">
	{#key attempt}
		<canvas bind:this={canvas}></canvas>
	{/key}
</div>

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
