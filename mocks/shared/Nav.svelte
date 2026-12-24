<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { lang, t, toggleLang } from '$lib/i18n';
	import { goTo, w } from './copy';
	import { PLACES } from './space/journey';

	let { tool }: { tool?: Snippet } = $props();
	const key = {
		home: 'nav_home',
		about: 'nav_about',
		experience: 'nav_experience',
		projects: 'nav_projects',
		skills: 'nav_skills',
		contact: 'nav_contact'
	} as const;

	let docked = $state(false);
	let here = $state(0);
	let menu = $state<HTMLElement>();
	let links = $state<HTMLElement>();
	let mark = $state({ x: 0, w: 0 });

	function go(e: MouseEvent, id: (typeof PLACES)[number]) {
		e.preventDefault();
		menu?.hidePopover();
		// Turi rides along on the way up
		if (id === 'home') dispatchEvent(new CustomEvent('back-to-top', { detail: { from: scrollY } }));
		goTo(id);
	}

	$effect(() => {
		void $t;
		const a = links?.children[here] as HTMLElement | undefined;
		if (a) mark = { x: a.offsetLeft + 14, w: a.offsetWidth - 28 };
	});

	$effect(() => {
		document.body.dataset.at = PLACES[here];
	});

	onMount(() => {
		const onScroll = () => {
			docked = scrollY > 60;
			const line = innerHeight * 0.45;
			here = PLACES.reduce(
				(best, id, i) =>
					(document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line ? i : best,
				0
			);
		};
		onScroll();
		addEventListener('scroll', onScroll, { passive: true });
		return () => removeEventListener('scroll', onScroll);
	});
</script>

{#snippet list()}
	{#each PLACES as id, i}
		<a href="#{id}" aria-current={here === i ? 'location' : undefined} onclick={(e) => go(e, id)}
			>{$t[key[id]]}</a
		>
	{/each}
{/snippet}

<header class="navbar" class:docked>
	<div class="ground"></div>
	<nav aria-label={$w.menu}>
		<a class="name" class:shown={here > 0} href="#home" onclick={(e) => go(e, 'home')}
			>Giuseppe Bellamacina</a
		>
		<div class="links" bind:this={links}>
			{@render list()}
			<span class="mark" style="--x:{mark.x}px;--w:{mark.w}"></span>
		</div>
		<div class="tools">
			<span class="tool">{@render tool?.()}</span>
			<button
				class="plain lang"
				onclick={toggleLang}
				aria-label={$lang === 'it' ? 'Switch to English' : 'Passa all’italiano'}
			>
				<span class:on={$lang === 'it'}>IT</span><span class:on={$lang === 'en'}>EN</span>
			</button>
			<button class="plain burger" popovertarget="menu">{$w.menu}</button>
		</div>
	</nav>
</header>
<div
	id="menu"
	popover
	bind:this={menu}
	onclick={(e) => (e.target as HTMLElement).closest('button') && menu?.hidePopover()}
	role="presentation"
	ontoggle={(e) => document.body.classList.toggle('nav-menu-open', e.newState === 'open')}
>
	{@render list()}
	{@render tool?.()}
</div>

<style>
	.navbar {
		position: fixed;
		z-index: 1000;
		top: 0;
		left: 0;
		right: 0;
		height: 64px;
		transform: translateY(16px);
		transition: transform 0.55s var(--ease);
	}
	.docked {
		transform: none;
	}
	/* One layer, cut to the size of the floating bar; docking opens the cut to the screen's edges */
	.ground {
		position: absolute;
		inset: 0;
		background: color-mix(in srgb, rgba(var(--bg-dark-rgb), 0.82) 92%, white);
		backdrop-filter: blur(16px);
		clip-path: inset(0 max(16px, 50vw - 560px) round 16px);
		transition: clip-path 0.55s var(--ease);
	}
	.docked .ground {
		clip-path: inset(0 0 round 0);
	}
	nav {
		position: relative;
		height: 100%;
		max-width: 1120px;
		margin: 0 auto;
		padding: 0 20px;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
	}
	a {
		text-decoration: none;
		color: inherit;
	}
	.name {
		font:
			600 1.02rem/1 'Outfit',
			sans-serif;
		opacity: 0;
		visibility: hidden;
		transform: translateY(6px);
		transition: 0.35s var(--ease);
		white-space: nowrap;
	}
	.name.shown {
		opacity: 1;
		visibility: visible;
		transform: none;
	}
	.links {
		position: relative;
		display: flex;
	}
	.links a {
		padding: 0.75rem 14px;
		font-size: 0.94rem;
		color: var(--soft);
		white-space: nowrap;
		transition: color 0.2s;
	}
	.links a:hover,
	.links a[aria-current] {
		color: var(--ink);
	}
	.mark {
		position: absolute;
		left: 0;
		bottom: 4px;
		width: 1px;
		height: 2px;
		background: var(--accent);
		transform-origin: 0 0;
		transform: translateX(var(--x)) scaleX(var(--w));
		transition: transform 0.45s var(--ease);
	}
	.tools {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: 0.4rem;
	}
	.lang {
		display: flex;
		gap: 0.5rem;
		min-height: 44px;
		align-items: center;
		padding: 0 0.6rem;
		font-size: 0.88rem;
		color: var(--mute);
	}
	.lang .on {
		color: var(--ink);
		font-weight: 600;
	}
	.burger {
		display: none;
		min-height: 44px;
		padding: 0 0.4rem;
		font-weight: 600;
	}
	#menu {
		position: fixed;
		inset: 72px 12px auto;
		width: auto;
		margin: 0;
		padding: 0.6rem;
		border: 0;
		border-radius: var(--r);
		background: var(--panel);
		color: var(--ink);
	}
	#menu a {
		display: block;
		padding: 0.85rem 1rem;
		font:
			500 1.35rem/1.1 'Outfit',
			sans-serif;
		border-radius: var(--r-s);
	}
	#menu a[aria-current] {
		background: var(--surface);
	}
	@media (max-width: 1000px) {
		.links {
			display: none;
		}
		.burger {
			display: block;
		}
		nav {
			grid-template-columns: 1fr auto;
		}
	}
	#menu :global(button) {
		padding: 0.85rem 1rem;
		font:
			500 1.35rem/1.1 'Outfit',
			sans-serif;
	}
	@media (max-width: 767px) {
		.tool {
			display: none;
		}
		nav {
			gap: 0.4rem;
			padding: 0 14px 0 20px;
		}
		.navbar {
			transform: none;
		}
		.ground {
			clip-path: none;
		}
		.name {
			opacity: 1;
			visibility: visible;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.navbar,
		.ground,
		.mark,
		.name {
			transition: none;
		}
	}
</style>
