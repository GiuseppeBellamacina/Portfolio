<script lang="ts">
	import { t } from '$lib/i18n';
</script>

<section id="about">
	<div class="veil">
		<h2 class="sr">{$t.about_title}</h2>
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
		min-height: 115svh;
		padding: 130px var(--gutter) 160px;
		display: grid;
		align-content: center;
	}
	.veil {
		max-width: 940px;
		margin: 0 auto;
	}
	.lead {
		font:
			500 clamp(1.7rem, 1.1rem + 2.1vw, 2.9rem) / 1.2 'Outfit',
			sans-serif;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.rest {
		margin-top: 2.6rem;
		columns: 2;
		column-gap: 3rem;
		color: var(--soft);
		line-height: 1.65;
	}
	.rest p {
		break-inside: avoid;
		margin-bottom: 1.1rem;
	}
	.lead :global(strong) {
		font-weight: 600;
	}
	.rest :global(strong) {
		font-weight: 600;
		color: var(--ink);
	}
	@media (min-width: 1360px) {
		.veil {
			translate: -60px 0;
		}
	}
	@media (max-width: 767px) {
		section {
			padding: calc(100px + var(--turi-strip, 84px)) 20px 100px;
		}
		.rest {
			columns: 1;
		}
	}
</style>
