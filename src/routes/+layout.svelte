<script lang="ts">
	import '../app.css';
	import '../lib/performance.css';
	import { dev } from '$app/environment';
	import { initFpsMeter } from '$lib/fpsMeter';
	import { onMount } from 'svelte';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import { injectSpeedInsights } from '@vercel/speed-insights/sveltekit';
	import { initLang } from '$lib/i18n';
	import { initLangMorph } from '$lib/langMorph';
	import { initClickFeedback } from '$lib/clickFeedback';
	import { startBoot } from '$lib/boot';
	import { currentSeason, initSeason } from '$lib/stores/seasonStore';
	import { initTimeOfDay, timeOfDay } from '$lib/stores/timeOfDayStore';

	injectAnalytics({ mode: dev ? 'development' : 'production' });
	injectSpeedInsights();

	let { children } = $props();

	onMount(() => {
		initLang();
		initTimeOfDay();
		const offSeason = initSeason();
		// Children have already registered what the opening waits for (their onMount runs first)
		startBoot();

		// Pause heavy CSS animations when the tab is hidden to save GPU/CPU
		const onVis = () => document.body.classList.toggle('tab-hidden', document.hidden);
		document.addEventListener('visibilitychange', onVis);
		onVis();

		const offMorph = initLangMorph();
		const offFeedback = initClickFeedback();
		const offFps = dev ? initFpsMeter() : undefined;

		return () => {
			document.removeEventListener('visibilitychange', onVis);
			offMorph();
			offFeedback();
			offSeason();
			offFps?.();
		};
	});

	// Apply seasonal CSS class on <body> — idempotent: currentSeason's initial
	// value already mirrors what's on <body> (see seasonStore.ts), so this
	// never has to "correct" anything after the fact.
	$effect(() => {
		const season = $currentSeason;
		const classes = ['season-snow', 'season-newyear', 'season-summer'];
		classes.forEach((c) => document.body.classList.remove(c));
		if (season !== 'default') {
			document.body.classList.add(`season-${season}`);
		}
	});

	// Apply day/night CSS class on <body> — independent of season, same
	// idempotent reasoning as above (see timeOfDayStore.ts).
	$effect(() => {
		const mode = $timeOfDay;
		document.body.classList.toggle('tod-day', mode === 'day');
		document.body.classList.toggle('tod-night', mode === 'night');
	});
</script>

{@render children()}
