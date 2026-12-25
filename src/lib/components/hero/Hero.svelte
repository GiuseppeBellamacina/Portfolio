<script lang="ts">
	import { onMount } from 'svelte';
	import type { Component } from 'svelte';
	import { get } from 'svelte/store';
	import { currentSeason } from '$lib/stores/seasonStore';
	import type { Season } from '$lib/stores/seasonStore';
	import { t, lang } from '$lib/i18n';
	import { bootTask, whenBooted } from '$lib/boot';
	import { getBaseTexts, getSeasonalGreetings } from './heroData';
	import { startTypingEffect } from './typingEffect';
	import { downloadCV, type CvDownloadState } from '$lib/cvDownload';
	import { goTo, reducedMotion, SOCIALS } from '$lib/site';
	import './hero.css';

	type SeasonalProps = { forceShow?: boolean };
	const seasonalLoaders: Record<
		'snow' | 'summer' | 'newyear',
		() => Promise<{ default: Component<SeasonalProps> }>
	> = {
		snow: () => import('$lib/components/seasonal/SnowEffect.svelte'),
		summer: () => import('$lib/components/seasonal/SummerEffect.svelte'),
		newyear: () => import('$lib/components/seasonal/NewYearEffect.svelte')
	};

	/**
	 * Season implied by the current date — mirrors the exact windows checked
	 * inside each seasonal effect component (they stay authoritative).
	 */
	function dateSeason(): Season {
		const month = new Date().getMonth(); // 0-11
		const day = new Date().getDate();
		if ((month === 11 && day === 31) || (month === 0 && day <= 2)) return 'newyear';
		if ((month === 11 && day >= 1 && day <= 30) || (month === 0 && day >= 3 && day <= 6)) {
			return 'snow';
		}
		if (month >= 5 && month <= 7) return 'summer';
		return 'default';
	}

	// Only the active season's effect is mounted, via dynamic import, so
	// off-season chunks never enter the initial bundle. The terminal
	// `theme` command overrides the calendar via the season store.
	let SeasonalEffect = $state<Component<SeasonalProps> | null>(null);

	$effect(() => {
		const storeSeason = $currentSeason;
		const active = storeSeason !== 'default' ? storeSeason : dateSeason();
		if (active === 'default') {
			SeasonalEffect = null;
			return;
		}
		let cancelled = false;
		seasonalLoaders[active]()
			.then((mod) => {
				if (!cancelled) SeasonalEffect = mod.default;
			})
			.catch(() => {
				/* decorative effect — fail silently */
			});
		return () => {
			cancelled = true;
		};
	});

	let typed = $state('');
	let section: HTMLElement;

	let cvState = $state<CvDownloadState>('idle');
	async function handleCvDownload(e: MouseEvent) {
		e.preventDefault();
		if (cvState === 'loading') return;
		cvState = 'loading';
		await downloadCV();
		cvState = 'done';
		setTimeout(() => (cvState = 'idle'), 2200);
	}

	function getTexts(): string[] {
		const currentLang = get(lang);
		const greetings = getSeasonalGreetings(currentLang)[get(currentSeason)];
		const texts = [...getBaseTexts(currentLang)];
		// With reduced motion the effect prints every text at once: one is enough
		if (reducedMotion()) return texts.slice(0, 1);
		if (!greetings) return texts;
		for (let i = 0; i < greetings.length; i++) {
			const pos = Math.floor((texts.length / (greetings.length + 1)) * (i + 1));
			texts.splice(pos, 0, greetings[i]);
		}
		return texts;
	}

	onMount(() => {
		let cancelTyping = () => {};
		let destroyed = false;
		// The page opens when the language is settled and the photo and sky are ready (boot.ts);
		// only then does the subtitle start typing
		const photo = section.querySelector<HTMLImageElement>('.hero-photo');
		if (photo) bootTask(photo.decode(), 1200);
		void whenBooted().then(() => {
			if (!destroyed) cancelTyping = startTypingEffect(getTexts, (text) => (typed = text));
		});
		return () => {
			destroyed = true;
			cancelTyping();
		};
	});
</script>

<section id="home" class="hero" bind:this={section}>
	{#if SeasonalEffect}
		<SeasonalEffect />
	{/if}
	<div class="hero-in">
		<picture>
			<source srcset="/assets/profile.avif" type="image/avif" />
			<img
				src="/assets/profile.webp"
				alt="Giuseppe Bellamacina"
				class="hero-photo"
				fetchpriority="high"
				width="192"
				height="192"
			/>
		</picture>
		<div class="hero-words">
			<h1>Giuseppe Bellamacina</h1>
			<p class="hero-role">{$t.hero_role}</p>
			<p class="hero-typing" aria-hidden="true"><span class="caret">{typed}</span></p>
			<div class="hero-act">
				<a
					href="#experience"
					class="btn btn-primary"
					onclick={(e) => {
						e.preventDefault();
						goTo('experience');
					}}>{$t.hero_viewExperience}</a
				>
				<a
					href="https://raw.githubusercontent.com/GiuseppeBellamacina/CurriculumVitae/main/cv.pdf"
					download="Giuseppe_Bellamacina_CV.pdf"
					rel="noopener noreferrer"
					class="btn btn-secondary cv-btn"
					class:is-loading={cvState === 'loading'}
					class:is-done={cvState === 'done'}
					onclick={handleCvDownload}
				>
					{#if cvState === 'loading'}
						<i class="fas fa-download" aria-hidden="true"></i>
						{$t.cv_downloading}
					{:else if cvState === 'done'}
						<i class="fas fa-check" aria-hidden="true"></i>
						{$t.cv_downloaded}
					{:else}
						<i class="fas fa-download" aria-hidden="true"></i>
						{$t.hero_downloadCV}
					{/if}
				</a>
				<span class="hero-social">
					{#each SOCIALS as s}
						<a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
							><i class={s.icon} aria-hidden="true"></i></a
						>
					{/each}
				</span>
			</div>
		</div>
	</div>
</section>
