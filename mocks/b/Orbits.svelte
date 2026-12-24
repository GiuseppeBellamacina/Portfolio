<script lang="ts">
	// The planets are in the sky (see scene.ts): this section stays put while scrolling turns their
	// orbits, and tells the story of the one that comes to the front.
	import { onMount } from 'svelte';
	import { getTimelineItems } from '$lib/components/experience/experienceData';
	import { lang, t } from '$lib/i18n';
	import { w } from '../shared/copy';
	import Entry from '../shared/Entry.svelte';
	import { tell } from '../shared/timeline';
	import { entryAt } from './scene';

	let items = $derived(getTimelineItems($lang));
	let el: HTMLElement;
	let pinned = $state(false);
	let at = $state(0);
	let current = $derived(Math.round(at));

	function show(i: number) {
		const room = el.offsetHeight - innerHeight;
		scrollTo({ top: el.offsetTop + (room * (i + 0.3)) / 4.999, behavior: 'smooth' });
	}
	$effect(() => {
		if (pinned && at > 0) dispatchEvent(new CustomEvent('experience-card', { detail: current }));
	});
	onMount(() => {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const size = () => (pinned = !still && innerWidth >= 960 && innerHeight >= 640);
		const onScroll = () => {
			const k = (scrollY - el.offsetTop) / Math.max(1, el.offsetHeight - innerHeight);
			at = entryAt(Math.min(1, Math.max(0, k)));
		};
		size();
		onScroll();
		addEventListener('resize', size);
		addEventListener('scroll', onScroll, { passive: true });
		return () => {
			removeEventListener('resize', size);
			removeEventListener('scroll', onScroll);
		};
	});
</script>

<section id="experience" class:pinned bind:this={el}>
	<div class="stage">
		<header class:veil={pinned}>
			<h2>{$t.exp_title}</h2>
			<p>{$w.orbits}</p>
		</header>
		{#if pinned}
			<ul class="picks">
				{#each items as item, i}
					<li>
						<button class="plain" aria-current={i === current} onclick={() => show(i)}
							><b>{item.date.match(/\d{4}/)![0]}</b>
							{item.subtitle.split(',')[0]!.replace('Università degli Studi di', 'UniCT,')}</button
						>
					</li>
				{/each}
			</ul>
			<div class="now">
				{#key current}
					<article class="veil"><Entry item={items[current]!} /></article>
				{/key}
			</div>
		{:else}
			<ol>
				{#each items as item, i}
					<li class="veil" use:tell={i}><Entry {item} /></li>
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	section {
		padding: 120px var(--gutter) 90px;
	}
	.pinned {
		height: 560vh;
		padding: 0;
	}
	.pinned .stage {
		position: sticky;
		top: 0;
		height: 100vh;
		max-width: 1300px;
		margin: 0 auto;
		padding: 104px var(--gutter) 90px;
	}
	/* Turi keeps the left edge in this section */
	@media (min-width: 1360px) {
		section:not(.pinned),
		.pinned .stage {
			padding-left: 230px;
			max-width: none;
		}
	}
	.pinned h2 {
		font-size: clamp(2rem, 1.3rem + 2vw, 3rem);
	}
	header p {
		margin: 0.6rem 0 0;
		color: var(--soft);
	}
	.picks {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.8rem;
		margin: 1.1rem 0 2rem;
	}
	.now {
		max-width: 500px;
	}
	.picks button {
		min-height: 44px;
		font-size: 0.92rem;
		color: var(--mute);
		transition: color 0.25s;
	}
	.picks b {
		font-weight: 600;
		margin-right: 0.4rem;
	}
	.picks button:hover,
	.picks [aria-current='true'] {
		color: var(--ink);
	}
	article {
		animation: arrive 0.6s var(--ease) both;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateX(60px);
		}
	}
	section:not(.pinned) header {
		margin-bottom: 3rem;
	}
	ol {
		list-style: none;
		display: grid;
		gap: 4rem;
		max-width: 640px;
	}
	@media (max-width: 767px) {
		section {
			padding: calc(100px + var(--turi-strip, 84px)) 20px 110px;
		}
	}
</style>
