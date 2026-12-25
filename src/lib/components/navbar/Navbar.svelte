<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { lang, t, toggleLang } from '$lib/i18n';
	import { goHome, goTo } from '$lib/site';
	import { PLACES } from '../space/journey';
	import { askTerminal, closeDock, dockShown } from '../terminal/dock';
	import './navbar.css';

	const key = {
		home: 'nav_home',
		about: 'nav_about',
		experience: 'nav_experience',
		projects: 'nav_projects',
		skills: 'nav_skills',
		contact: 'nav_contact'
	} as const;

	let docked = $state(false);
	/** Where we are on the route: 1.5 is halfway between the second and the third section */
	let trip = $state(0);
	let here = $state(0);
	let menu: HTMLElement;
	let links: HTMLElement;
	/** Centre of each link, in px: the route's stops */
	let stops = $state(PLACES.map((_, i) => i * 100));

	const first = $derived(stops[0]);
	const travelled = $derived.by(() => {
		const i = Math.min(Math.floor(trip), stops.length - 1);
		const next = stops[i + 1] ?? stops[i];
		return stops[i] + (next - stops[i]) * (trip - i) - first;
	});

	function go(e: MouseEvent, id: (typeof PLACES)[number]) {
		e.preventDefault();
		menu.hidePopover();
		if (id === 'home') goHome();
		else goTo(id);
	}

	const measure = () =>
		(stops = [...links.querySelectorAll('a')].map((a) => a.offsetLeft + a.offsetWidth / 2));
	$effect(() => {
		void $t;
		void tick().then(measure);
	});

	onMount(() => {
		const onScroll = () => {
			docked = scrollY > 60;
			const tops = PLACES.map(
				(id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity
			);
			const line = innerHeight * 0.45;
			here = tops.reduce((best, top, i) => (top <= line ? i : best), 0);
			// Where a click on each link stops: under the bar, and never past the end of the page
			const root = document.documentElement;
			const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
			const end = root.scrollHeight - innerHeight;
			const at = tops.map((top) => Math.min(end, Math.max(0, top + scrollY - pad)));
			const i = at.reduce((best, y, k) => (y <= scrollY + 1 ? k : best), 0);
			const next = at[i + 1];
			trip = next === undefined ? i : i + Math.max(0, (scrollY - at[i]) / (next - at[i]));
		};
		onScroll();
		const ro = new ResizeObserver(() => {
			measure();
			onScroll();
		});
		ro.observe(document.body);
		addEventListener('scroll', onScroll, { passive: true });
		return () => {
			ro.disconnect();
			removeEventListener('scroll', onScroll);
			document.body.classList.remove('nav-menu-open');
		};
	});
</script>

{#snippet list()}
	{#each PLACES as id, i}
		<a href="#{id}" aria-current={here === i ? 'location' : undefined} onclick={(e) => go(e, id)}
			>{$t[key[id]]}</a
		>
	{/each}
{/snippet}

<!-- The flag of the language you would switch to -->
{#snippet flag()}
	{#if $lang === 'en'}
		<svg class="flag-icon" viewBox="0 0 640 480" aria-hidden="true"
			><path fill="#fff" d="M0 0h640v480H0z" /><path fill="#009246" d="M0 0h213.3v480H0z" /><path
				fill="#ce2b37"
				d="M426.7 0H640v480H426.7z"
			/></svg
		>
	{:else}
		<svg class="flag-icon" viewBox="0 0 640 480" aria-hidden="true"
			><path fill="#012169" d="M0 0h640v480H0z" /><path
				fill="#FFF"
				d="m75 0 244 181L562 0h78v62L400 241l240 178v61h-80L320 301 81 480H0v-60l239-178L0 64V0z"
			/><path
				fill="#C8102E"
				d="m424 281 216 159v40L369 281zm-184 20 6 35L54 480H0zM640 0v3L391 191l2-44L590 0zM0 0l239 176h-60L0 42z"
			/><path fill="#FFF" d="M241 0v480h160V0zM0 160v160h640V160z" /><path
				fill="#C8102E"
				d="M0 193v96h640v-96zM273 0v480h96V0z"
			/></svg
		>
	{/if}
{/snippet}

<header class="navbar" class:docked>
	<div class="nav-ground"></div>
	<nav aria-label="Menu">
		<a class="nav-name" href="#home" onclick={(e) => go(e, 'home')}>
			<img src="/assets/profile.webp" alt="" width="32" height="32" />
			<span>Giuseppe Bellamacina</span>
		</a>
		<div class="nav-links" bind:this={links}>
			{@render list()}
			<span
				class="nav-route"
				style:left="{first}px"
				style:width="{stops[stops.length - 1] - first}px"
				aria-hidden="true"
			>
				<span
					class="nav-done"
					style:transform="scaleX({travelled / (stops[stops.length - 1] - first || 1)})"
				></span>
				{#each stops as x, i}
					<span
						class="nav-stop"
						class:past={trip >= i - 0.02}
						class:here={here === i}
						style:left="{x - first}px"
					></span>
				{/each}
			</span>
		</div>
		<div class="nav-tools">
			<button
				class="plain terminal-key"
				aria-label={$dockShown ? $t.term_close : $t.term_open}
				aria-expanded={$dockShown}
				onclick={() => ($dockShown ? closeDock() : askTerminal())}
			>
				<i class="fas fa-terminal" aria-hidden="true"></i>
			</button>
			<button class="plain nav-lang" onclick={toggleLang} aria-label={$t.nav_switchLang}
				>{@render flag()}</button
			>
			<button class="plain nav-burger" popovertarget="menu" aria-label={$t.nav_open}>Menu</button>
		</div>
	</nav>
	<span class="nav-line" style:transform="scaleX({trip / (PLACES.length - 1)})" aria-hidden="true"
	></span>
</header>
<div
	id="menu"
	class="nav-sheet"
	popover
	bind:this={menu}
	ontoggle={(e) => document.body.classList.toggle('nav-menu-open', e.newState === 'open')}
>
	{@render list()}
	<button
		class="plain"
		onclick={() => {
			menu.hidePopover();
			askTerminal();
		}}>{$t.term_title}</button
	>
</div>
