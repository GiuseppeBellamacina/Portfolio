<script lang="ts">
	import { onMount } from 'svelte';
	import type { Component } from 'svelte';
	import { get } from 'svelte/store';
	import { currentSeason } from '$lib/stores/seasonStore';
	import type { Season } from '$lib/stores/seasonStore';
	import { t, lang } from '$lib/i18n';
	import { bootTask, whenBooted } from '$lib/boot';
	import { getPhrases, getSeasonalGreetings } from './heroData';
	import { startTypingEffect, type Run } from './typingEffect';
	import { downloadCV, type CvDownloadState } from '$lib/cvDownload';
	import { SOCIALS, goTo, writeEmail } from '$lib/site';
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

	// Only the active season's effect is mounted, via dynamic import, so
	// off-season chunks never enter the initial bundle. The store starts from the
	// calendar; the terminal's themes override it, 'default' (no season) included.
	let SeasonalEffect = $state<Component<SeasonalProps> | null>(null);

	$effect(() => {
		const active = $currentSeason;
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

	let runs = $state.raw<Run[]>([]);
	/** The caret stands where the first missing letter is, or at the end */
	const caret = $derived(runs.findIndex((r, i) => r.rest || i === runs.length - 1));
	let section: HTMLElement;

	let cvState = $state<CvDownloadState>('idle');
	async function handleCvDownload(e: MouseEvent) {
		e.preventDefault();
		if (cvState !== 'idle') return;
		cvState = 'loading';
		// The file takes an instant: the bar in app.css needs this long to be seen
		await downloadCV(1200);
		cvState = 'done';
		setTimeout(() => (cvState = 'idle'), 2200);
	}

	function getTexts(): string[] {
		const currentLang = get(lang);
		const greetings = getSeasonalGreetings(currentLang)[get(currentSeason)];
		const texts = [...getPhrases(currentLang)];
		if (!greetings) return texts;
		for (let i = 0; i < greetings.length; i++) {
			const pos = Math.floor((texts.length / (greetings.length + 1)) * (i + 1));
			texts.splice(pos, 0, greetings[i]);
		}
		return texts;
	}

	onMount(() => {
		let typing: ReturnType<typeof startTypingEffect> | undefined;
		let destroyed = false;
		let shownLang = get(lang);
		const offLang = lang.subscribe((l) => {
			if (l === shownLang) return;
			shownLang = l;
			typing?.relang();
		});
		// The page opens when the language is settled and the photo and sky are ready (boot.ts);
		// only then does the subtitle start typing
		const photo = section.querySelector<HTMLImageElement>('.hero-photo');
		if (photo) bootTask(photo.decode(), 1200);
		void whenBooted().then(() => {
			if (!destroyed) typing = startTypingEffect(getTexts, (now) => (runs = now));
		});
		return () => {
			destroyed = true;
			typing?.stop();
			offLang();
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
			<p class="sr-only">{getPhrases($lang)[0].replaceAll('**', '')}</p>
			<p class="hero-typing" aria-hidden="true">
				{#each runs as r, i}<span class:accent={r.accent}
						>{r.typed}{#if i === caret}<span class="caret"></span>{/if}<span class="rest"
							>{r.rest}</span
						></span
					>{/each}
			</p>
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
					<!-- All three are there, one on top of the other: the button never changes size -->
					<span class:shown={cvState === 'idle'}
						><i class="fas fa-download" aria-hidden="true"></i>{$t.hero_downloadCV}</span
					>
					<span class:shown={cvState === 'loading'}
						><i class="fas fa-download" aria-hidden="true"></i>{$t.cv_downloading}</span
					>
					<span class:shown={cvState === 'done'}
						><i class="fas fa-check" aria-hidden="true"></i>{$t.cv_downloaded}</span
					>
				</a>
				<span class="hero-social">
					{#each SOCIALS as s}
						<a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
							><i class={s.icon} aria-hidden="true"></i></a
						>
					{/each}
					<button class="plain" onclick={writeEmail} aria-label={$t.contact_email}
						><i class="fas fa-envelope" aria-hidden="true"></i></button
					>
				</span>
			</div>
		</div>
	</div>
</section>
