<script lang="ts">
	// The terminal lives on the right edge: open by itself next to the bio, one key away elsewhere
	import { onMount } from 'svelte';
	import Terminal from '$lib/components/terminal/Terminal.svelte';
	import { w } from '../shared/copy';

	let { open = $bindable(), inAbout }: { open: boolean; inAbout: boolean } = $props();
	let el: HTMLElement;
	let opener: HTMLElement | undefined;
	/** Closed by hand while reading the bio: it stays closed until asked for */
	let refused = $state(false);
	let roomy = $state(false);
	let shown = $derived(open || (inAbout && roomy && !refused));

	$effect(() => {
		// Turi steps to the side of the panel instead of standing on it
		const right = innerWidth >= 1360 && !['experience', 'skills'].includes(place);
		document.body.style.setProperty('--turi-shift', shown && right ? '-444px' : '0px');
	});
	let place = $state('home');
	export function toggle() {
		if (shown) close();
		else {
			opener = document.activeElement as HTMLElement;
			open = true;
			refused = false;
			setTimeout(() => el.querySelector<HTMLInputElement>('.term-input')?.focus(), 350);
		}
	}
	function close() {
		open = false;
		refused = true;
		opener?.focus({ preventScroll: true });
		opener = undefined;
	}
	onMount(() => {
		const size = () => (roomy = innerWidth >= 1100);
		size();
		const onScroll = () => {
			const line = innerHeight * 0.45;
			for (const s of document.querySelectorAll<HTMLElement>('main > section'))
				if (s.getBoundingClientRect().top <= line) place = s.id;
		};
		addEventListener('resize', size);
		addEventListener('scroll', onScroll, { passive: true });
		return () => {
			removeEventListener('resize', size);
			removeEventListener('scroll', onScroll);
			document.body.style.removeProperty('--turi-shift');
		};
	});
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && open && close()} />

<aside bind:this={el} class:shown aria-label={$w.terminal} inert={!shown}>
	<header>
		<h2>{$w.terminal}</h2>
		<button class="plain" onclick={close} aria-label={$w.closeTerminal}>
			<svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="2"
				><path d="M6 6l12 12M18 6L6 18" /></svg
			>
		</button>
	</header>
	<Terminal onCommandExecuted={() => dispatchEvent(new Event('sky-pulse'))} />
	<p>{$w.terminalHint}</p>
</aside>

<style>
	aside {
		position: fixed;
		z-index: 950;
		top: 84px;
		bottom: 20px;
		right: 20px;
		width: 420px;
		display: flex;
		flex-direction: column;
		border-radius: var(--r);
		background: color-mix(in srgb, rgba(var(--bg-dark-rgb), 0.86) 93%, white);
		backdrop-filter: blur(22px);
		transform: translateX(60px);
		opacity: 0;
		visibility: hidden;
		transition:
			transform 0.65s var(--ease),
			opacity 0.3s,
			visibility 0.65s;
	}
	.shown {
		transform: none;
		opacity: 1;
		visibility: visible;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.7rem 0.7rem 0 1.3rem;
	}
	h2 {
		font:
			600 1.15rem/1 'Outfit',
			sans-serif;
	}
	header button {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		color: var(--soft);
		border-radius: var(--r-s);
	}
	header button:hover {
		background: var(--surface);
		color: var(--ink);
	}
	aside :global(.terminal) {
		flex: 1;
	}
	p {
		padding: 0.4rem 1.3rem 1.1rem;
		font-size: 0.88rem;
		color: var(--mute);
	}
	@media (max-width: 767px) {
		aside {
			inset: auto 0 0;
			width: auto;
			height: min(62dvh, 520px);
			border-radius: var(--r) var(--r) 0 0;
			background: var(--panel);
			transform: translateY(105%);
			z-index: 1001;
		}
		.shown {
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		aside {
			transition: none;
		}
	}
</style>
