<script lang="ts">
	import { baseTranslation, t, type Translation } from '$lib/i18n';
	import { askTerminal } from '../terminal/dock';
	import './about.css';

	// The prerendered page is English, and hydration keeps {@html} as it finds it: start from the same
	// words, then change them, or an Italian visitor would read English here
	let bio = $state<Translation>(baseTranslation);
	$effect(() => {
		bio = $t;
	});
</script>

<section id="about" class="about">
	<div class="veil">
		<h2 class="sr-only">{$t.about_title}</h2>
		<p class="about-lead">{@html bio.about_p1}</p>
		<div class="about-rest">
			<p>{@html bio.about_p2}</p>
			<p>{@html bio.about_p3}</p>
			<p>{@html bio.about_p4}</p>
			<p>{@html bio.about_p5}</p>
		</div>
		<button class="btn btn-secondary about-terminal" onclick={askTerminal}>
			<i class="fas fa-terminal" aria-hidden="true"></i>
			{$t.term_open}
		</button>
	</div>
</section>
