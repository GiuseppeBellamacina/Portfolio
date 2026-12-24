<script lang="ts">
	// The terminal is the page here: the bio is what its first command prints, as on the site today
	import Terminal from '$lib/components/terminal/Terminal.svelte';
	import { t } from '$lib/i18n';
	import { w } from '../shared/copy';
</script>

<section id="about">
	<div class="top">
		<h2>{$t.about_title}</h2>
		<p>{$w.terminalHint}</p>
	</div>
	<div class="screen">
		<Terminal onCommandExecuted={() => dispatchEvent(new Event('sky-pulse'))} />
	</div>
</section>

<style>
	section {
		min-height: 100svh;
		padding: 110px var(--gutter) 90px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 1.6rem;
	}
	.top,
	.screen {
		/* the network keeps the right half */
		width: min(800px, 100%);
		margin-left: max(0px, (100vw - 1300px) / 2);
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem 2rem;
	}
	.top p {
		color: var(--soft);
	}
	.screen {
		--term-size: 0.98rem;
		--term-pad: 1.6rem 1.9rem;
		height: min(640px, 66svh);
		display: flex;
		border-radius: var(--r);
		/* thin enough to see the network light up behind the words */
		background: rgba(var(--bg-dark-rgb), 0.74);
	}
	.screen :global(.terminal) {
		flex: 1;
		min-width: 0;
	}
	@media (max-width: 767px) {
		section {
			padding: calc(90px + var(--turi-strip, 84px)) 14px 80px;
		}
		.screen {
			--term-pad: 1rem;
			height: 62svh;
		}
	}
</style>
