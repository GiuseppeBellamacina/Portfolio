<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import { besideBio, closeDock, dockShown, dockSnow } from './dock';
	import Terminal from './Terminal.svelte';
	import './dock.css';

	let el: HTMLElement;
	let sky: HTMLElement;
	let opener: HTMLElement | null = null;

	// Opened by hand: the caret is in it at once, and closing gives the focus back
	onMount(() => {
		const onOpen = () => {
			opener = document.activeElement as HTMLElement;
			setTimeout(
				() => el.querySelector<HTMLInputElement>('.term-input')?.focus({ preventScroll: true }),
				350
			);
		};
		addEventListener('terminal-open', onOpen);
		return () => removeEventListener('terminal-open', onOpen);
	});
	// Snow that piles on the panel, to dig and roll into snowballs. Loaded only when it falls
	onMount(() => {
		let snowing: { destroy(): void } | undefined;
		let timer: ReturnType<typeof setTimeout>;
		const stop = () => {
			snowing?.destroy();
			snowing = undefined;
		};
		const off = dockSnow.subscribe(async (on) => {
			clearTimeout(timer);
			// It fades with the panel, then it is gone
			if (!on) return void (timer = setTimeout(stop, 400));
			const { snow } = await import('cosmic-seasons/svelte');
			if ($dockSnow) snowing ??= snow(sky, { box: '.terminal-dock', theme: 'dark' });
		});
		return () => {
			off();
			clearTimeout(timer);
			stop();
		};
	});
	function close() {
		closeDock();
		(opener ?? document.querySelector<HTMLElement>('.terminal-key'))?.focus({
			preventScroll: true
		});
		opener = null;
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && $dockShown && (opener || el.contains(document.activeElement)))
			close();
	}}
/>

<!-- The snow falls in here; only beside the bio does it take the pointer from the page -->
<div class="dock-stage" class:snowing={$dockSnow} class:playable={$dockSnow && $besideBio}>
	<div class="dock-sky" bind:this={sky}>
		<aside
			class="terminal-dock"
			class:shown={$dockShown}
			bind:this={el}
			aria-label={$t.term_title}
			inert={!$dockShown}
		>
			<header>
				<h2>{$t.term_title}</h2>
				<button class="plain" onclick={close} aria-label={$t.term_close}>
					<svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="2"
						><path d="M6 6l12 12M18 6L6 18" /></svg
					>
				</button>
			</header>
			<Terminal onCommandExecuted={() => dispatchEvent(new Event('sky-pulse'))} />
			<p>{$t.term_hint}</p>
		</aside>
	</div>
</div>
