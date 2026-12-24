<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import { get } from 'svelte/store';
	import { whenBooted } from '$lib/boot';
	import { getBaseTexts, getSeasonalGreetings } from '$lib/components/hero/heroData';
	import { startTypingEffect } from '$lib/components/hero/typingEffect';
	import { lang, t } from '$lib/i18n';
	import { currentSeason } from '$lib/stores/seasonStore';
	import { CV_URL, goTo, SOCIALS, w } from './copy';

	/** core: everything around the galaxy's centre; split: words left, galaxy right; line: photo and name on one line */
	let { layout }: { layout: 'core' | 'split' | 'line' } = $props();

	let typed = $state('');
	let Effect = $state<Component<{ forceShow?: boolean }> | null>(null);
	const loaders = {
		snow: () => import('$lib/components/seasonal/SnowEffect.svelte'),
		summer: () => import('$lib/components/seasonal/SummerEffect.svelte'),
		newyear: () => import('$lib/components/seasonal/NewYearEffect.svelte')
	};
	$effect(() => {
		const s = $currentSeason;
		Effect = null;
		if (s === 'default') return;
		let gone = false;
		void loaders[s]().then((m) => !gone && (Effect = m.default));
		return () => (gone = true);
	});

	const texts = () => {
		const l = get(lang);
		const hello = getSeasonalGreetings(l)[get(currentSeason)] ?? [];
		const all = [...hello, ...getBaseTexts(l)];
		// With reduced motion the effect prints every text at once: one is enough
		return matchMedia('(prefers-reduced-motion: reduce)').matches ? all.slice(0, 1) : all;
	};
	onMount(() => {
		let stop = () => {};
		void whenBooted().then(() => (stop = startTypingEffect(texts, (x) => (typed = x))));
		return () => stop();
	});
</script>

<section id="home" class="hero {layout}">
	{#if Effect}<Effect forceShow />{/if}
	<img
		class="hero-photo"
		src="/assets/profile.webp"
		alt="Giuseppe Bellamacina"
		width="192"
		height="192"
		fetchpriority="high"
	/>
	<div class="words">
		<h1>Giuseppe Bellamacina</h1>
		<p class="role">{$w.role}</p>
		<p class="typing" aria-hidden="true">{typed}<span class="caret"></span></p>
		<div class="act">
			<button class="btn btn-primary" onclick={() => goTo('experience')}
				>{$t.hero_viewExperience}</button
			>
			<a class="btn btn-secondary" href={CV_URL} target="_blank" rel="noopener noreferrer"
				>{$t.hero_downloadCV}</a
			>
			<span class="social">
				{#each SOCIALS as s}
					<a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
						><i class="fab {s.icon}" aria-hidden="true"></i></a
					>
				{/each}
			</span>
		</div>
	</div>
</section>

<style>
	.hero {
		min-height: 100svh;
		padding: 100px var(--gutter) 70px;
		display: grid;
		overflow: clip;
	}
	.hero-photo {
		height: auto;
		border-radius: 50%;
		object-fit: cover;
		aspect-ratio: 1;
	}
	h1 {
		font:
			600 clamp(2.9rem, 1.4rem + 5.4vw, 6.2rem) / 0.98 'Outfit',
			sans-serif;
		letter-spacing: -0.035em;
		color: var(--ink);
		text-wrap: balance;
	}
	.role {
		margin-top: 1.1rem;
		font-size: clamp(1.05rem, 0.95rem + 0.5vw, 1.35rem);
		line-height: 1.45;
		color: var(--ink);
		text-wrap: balance;
	}
	.typing {
		margin-top: 0.35rem;
		min-height: 1.6em;
		font-size: clamp(1.05rem, 0.95rem + 0.5vw, 1.35rem);
		color: color-mix(in srgb, var(--accent) 72%, white);
	}
	.caret {
		display: inline-block;
		width: 2px;
		height: 1.05em;
		margin-left: 3px;
		vertical-align: -0.16em;
		background: currentColor;
		animation: blink 1.1s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
	.act {
		margin-top: 2rem;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem;
	}
	.social {
		display: flex;
		margin-left: 0.3rem;
	}
	.social a {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		font-size: 1.3rem;
		color: var(--soft);
		text-decoration: none;
	}
	.social a:hover {
		color: var(--ink);
	}

	/* Leaving: you fly through the words, towards the galaxy */
	@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%)) {
		@media (prefers-reduced-motion: no-preference) {
			.words,
			.hero-photo {
				animation: pass linear both;
				animation-timeline: scroll(root);
				animation-range: 0 62vh;
			}
		}
	}
	@keyframes pass {
		to {
			opacity: 0;
			transform: scale(1.35);
		}
	}

	/* A: the photo is the heart of the galaxy, everything else hangs from it */
	.core {
		align-content: center;
		justify-items: center;
		text-align: center;
		gap: clamp(1.6rem, 5vh, 3.4rem);
	}
	.core .hero-photo {
		width: clamp(120px, 19vh, 176px);
	}
	.core .act {
		justify-content: center;
	}

	/* B: words left, the galaxy and the photo on the right */
	.split {
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		align-items: center;
		max-width: 1360px;
		margin: 0 auto;
	}
	.split .words {
		grid-row: 1;
	}
	.split .hero-photo {
		grid-column: 2;
		grid-row: 1;
		justify-self: center;
		width: clamp(150px, 26vh, 230px);
	}

	/* C: photo and name on one line, low on the page, with the sky above */
	.line {
		align-content: end;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: clamp(1.2rem, 2.4vw, 2.4rem);
		padding-bottom: 12vh;
	}
	.line .hero-photo {
		width: clamp(84px, 9.4vw, 150px);
		align-self: start;
	}
	.line h1 {
		font-size: clamp(2.6rem, 1rem + 5.7vw, 6.8rem);
	}

	@media (max-width: 767px) {
		.hero {
			padding-top: calc(84px + var(--turi-strip, 84px));
			padding-bottom: 80px;
		}
		.split {
			grid-template-columns: 1fr;
			align-content: center;
			gap: 1.6rem;
		}
		.split .words {
			grid-row: 2;
		}
		.split .hero-photo {
			grid-column: 1;
			justify-self: start;
			width: 120px;
		}
		.line {
			grid-template-columns: 1fr;
			row-gap: 1.2rem;
		}
		.act .btn {
			flex: 1 1 auto;
		}
		.core .social,
		.social {
			flex-basis: 100%;
			justify-content: inherit;
			margin-left: -0.6rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.caret {
			display: none;
		}
	}
</style>
