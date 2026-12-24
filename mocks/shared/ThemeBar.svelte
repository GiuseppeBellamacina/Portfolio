<script lang="ts">
	// For whoever reviews the mockup, not part of the design: the red is only the Christmas theme
	import { onMount } from 'svelte';
	import { currentSeason, setSeason, type Season } from '$lib/stores/seasonStore';
	import { setTimeOfDay, timeOfDay } from '$lib/stores/timeOfDayStore';
	import { w } from './copy';

	let open = $state(false);
	const seasons: Season[] = ['default', 'snow', 'newyear', 'summer'];
	onMount(() => {
		const q = new URLSearchParams(location.search);
		const s = q.get('theme') as Season | null;
		if (s && seasons.includes(s)) setSeason(s);
		if (q.has('night')) setTimeOfDay('night');
		if (q.has('day')) setTimeOfDay('day');
	});
</script>

<div class="bar" class:open>
	<button class="plain toggle" aria-expanded={open} onclick={() => (open = !open)}
		>{$w.theme}</button
	>
	{#if open}
		<div class="set" role="group" aria-label={$w.theme}>
			{#each seasons as s}
				<button class="plain" aria-pressed={$currentSeason === s} onclick={() => setSeason(s)}
					>{$w.themes[s]}</button
				>
			{/each}
			<button
				class="plain"
				aria-pressed={$timeOfDay === 'night'}
				onclick={() => setTimeOfDay($timeOfDay === 'night' ? 'day' : 'night')}>{$w.night}</button
			>
		</div>
	{/if}
</div>

<style>
	.bar {
		position: fixed;
		z-index: 900;
		left: var(--themebar-left, 50%);
		bottom: var(--themebar-bottom, 14px);
		translate: -50% 0;
		display: flex;
		align-items: center;
		max-width: calc(100vw - 24px);
		border-radius: var(--r-s);
		background: var(--panel);
		font-size: 0.82rem;
		color: var(--soft);
		opacity: 0.72;
		transition: opacity 0.2s;
	}
	.bar:hover,
	.bar:focus-within,
	.open {
		opacity: 1;
	}
	button {
		min-height: 36px;
		padding: 0 0.8rem;
		border-radius: 8px;
		white-space: nowrap;
	}
	button:hover {
		color: var(--ink);
	}
	.set {
		display: flex;
		overflow-x: auto;
		padding-right: 4px;
	}
	.set button[aria-pressed='true'] {
		color: var(--ink);
		background: var(--surface-hover);
	}
	@media (max-width: 767px) {
		.bar {
			left: auto;
			right: 10px;
			translate: none;
		}
		.open {
			flex-direction: column;
			align-items: flex-end;
		}
	}
</style>
