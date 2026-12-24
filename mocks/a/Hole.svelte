<script lang="ts">
	// The black hole already in the repo (hero/blackHole.ts), laid over the sky at the end of the trip
	import { onMount } from 'svelte';
	let { near }: { near: number } = $props();
	let el: HTMLElement;
	let wanted = $derived(near > 0.02);
	let ready = false;
	onMount(() => () => stop?.());
	let stop: (() => void) | undefined;
	$effect(() => {
		if (!wanted || ready) return;
		ready = true;
		void import('$lib/components/hero/blackHole').then(
			async (m) => (stop = await m.initBlackHole(el))
		);
	});
</script>

<div
	bind:this={el}
	style:opacity={near}
	style:visibility={wanted ? 'visible' : 'hidden'}
	aria-hidden="true"
></div>

<style>
	div {
		position: fixed;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		mix-blend-mode: screen;
	}
	/* On a phone the ring runs behind the links */
	@media (max-width: 767px) {
		div {
			filter: brightness(0.42);
		}
	}
</style>
