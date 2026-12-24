<script lang="ts">
	import { t } from '$lib/i18n';
</script>

<section id="about">
	<div class="veil">
		<h2>{$t.about_title}</h2>
		<p class="lead">{@html $t.about_p1}</p>
		<div class="rest">
			<p>{@html $t.about_p2}</p>
			<p>{@html $t.about_p3}</p>
			<p>{@html $t.about_p4}</p>
			<p>{@html $t.about_p5}</p>
		</div>
	</div>
</section>

<style>
	section {
		min-height: 100svh;
		padding: 130px var(--gutter) 120px;
		display: flex;
		align-items: center;
	}
	.veil {
		/* the terminal and Turi stand on the right */
		width: min(620px, 100%);
		margin-left: max(0px, (100vw - 1300px) / 2);
	}
	.lead {
		margin-top: 1.6rem;
		font-size: clamp(1.2rem, 1.05rem + 0.7vw, 1.55rem);
		line-height: 1.45;
		text-wrap: pretty;
	}
	.rest {
		margin-top: 1.5rem;
		display: grid;
		gap: 1rem;
		color: var(--soft);
		line-height: 1.65;
	}
	p :global(strong) {
		font-weight: 600;
		color: var(--ink);
	}
	@media (max-width: 1359px) {
		.veil {
			margin-left: 0;
			width: min(560px, 100%);
		}
		section {
			padding-bottom: 200px;
		}
	}
	@media (max-width: 767px) {
		section {
			padding: calc(100px + var(--turi-strip, 84px)) 20px 100px;
		}
	}
</style>
