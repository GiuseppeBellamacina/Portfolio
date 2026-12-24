<script lang="ts">
	// One line at the bottom of the screen, always there; it opens upwards when you use it
	import { onMount } from 'svelte';
	import Terminal from '$lib/components/terminal/Terminal.svelte';
	import { w } from '../shared/copy';

	let open = $state(false);
	let el: HTMLElement;
	export function focus() {
		el.querySelector<HTMLInputElement>('.term-input')?.focus();
	}
	function close() {
		open = false;
		(document.activeElement as HTMLElement | null)?.blur();
	}
	onMount(() => {
		document.body.classList.add('has-bar');
		// "/" jumps to it, as in many tools
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && open) close();
			if (e.key === '/' && !(e.target as HTMLElement).closest('input')) {
				e.preventDefault();
				focus();
			}
		};
		const away = (e: PointerEvent) => {
			if (open && !el.contains(e.target as Node)) open = false;
		};
		addEventListener('keydown', onKey);
		addEventListener('pointerdown', away);
		return () => {
			removeEventListener('keydown', onKey);
			removeEventListener('pointerdown', away);
			document.body.classList.remove('has-bar');
		};
	});
</script>

<aside bind:this={el} class:open aria-label={$w.terminal} onfocusin={() => (open = true)}>
	<Terminal onCommandExecuted={() => dispatchEvent(new Event('sky-pulse'))} />
	{#if open}
		<button class="plain" onclick={close} aria-label={$w.closeTerminal}>
			<svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="2"
				><path d="M6 6l12 12M18 6L6 18" /></svg
			>
		</button>
	{:else}
		<span class="hint">{$w.terminalHint}</span>
	{/if}
</aside>

<style>
	:global(body.has-bar) {
		--themebar-bottom: 72px;
	}
	@media (min-width: 1100px) {
		:global(body.has-bar) {
			--themebar-bottom: 21px;
			--themebar-left: calc(50% + 410px);
		}
	}
	aside {
		--term-pad: 0.75rem 1.1rem;
		position: fixed;
		z-index: 960;
		left: 50%;
		bottom: 14px;
		translate: -50% 0;
		width: min(680px, calc(100vw - 28px));
		height: 50px;
		display: flex;
		border-radius: 14px;
		background: color-mix(in srgb, rgba(var(--bg-dark-rgb), 0.86) 92%, white);
		backdrop-filter: blur(20px);
		transition: height 0.5s var(--ease);
	}
	.open {
		height: min(480px, 62dvh);
	}
	aside :global(.terminal) {
		flex: 1;
		min-width: 0;
	}
	aside:not(.open) :global(.line) {
		display: none;
	}
	aside:not(.open) :global(.terminal-body) {
		overflow: hidden;
	}
	.hint {
		position: absolute;
		left: 2.9rem;
		right: 1rem;
		top: 0;
		line-height: 50px;
		font-size: 0.92rem;
		color: var(--mute);
		pointer-events: none;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	button {
		position: absolute;
		top: 3px;
		right: 3px;
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		color: var(--soft);
		border-radius: 11px;
	}
	button:hover {
		background: var(--surface);
	}
	@media (prefers-reduced-motion: reduce) {
		aside {
			transition: none;
		}
	}
</style>
