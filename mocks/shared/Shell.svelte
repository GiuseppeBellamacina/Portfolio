<script lang="ts">
	// What every direction shares: the sky, the bar, Turi and his effects, the theme classes on <body>
	import { onMount, type Snippet } from 'svelte';
	import Mascot from '$lib/components/mascot/Mascot.svelte';
	import { startBoot } from '$lib/boot';
	import { initLang } from '$lib/i18n';
	import { currentSeason } from '$lib/stores/seasonStore';
	import { timeOfDay } from '$lib/stores/timeOfDayStore';
	import Nav from './Nav.svelte';
	import Sky, { type SceneOf } from './space/Sky.svelte';
	import type { Leg } from './space/journey';
	import ThemeBar from './ThemeBar.svelte';
	import TuriFx from './TuriFx.svelte';

	interface Props {
		scene: SceneOf;
		onleg?: (leg: Leg, dt: number) => void;
		/** Extra control in the bar */
		tool?: Snippet;
		children: Snippet;
	}
	let { scene, onleg, tool, children }: Props = $props();

	$effect(() => {
		for (const s of ['snow', 'newyear', 'summer'])
			document.body.classList.toggle(`season-${s}`, $currentSeason === s);
		document.body.classList.toggle('tod-night', $timeOfDay === 'night');
		document.body.classList.toggle('tod-day', $timeOfDay === 'day');
	});
	onMount(() => {
		initLang();
		startBoot();
		const onVis = () => document.body.classList.toggle('tab-hidden', document.hidden);
		document.addEventListener('visibilitychange', onVis);
		return () => document.removeEventListener('visibilitychange', onVis);
	});
</script>

<Sky {scene} {onleg} />
<Nav {tool} />
<main id="main-content">{@render children()}</main>
<TuriFx />
<Mascot />
<ThemeBar />
